import { z } from 'zod'
import { HttpError } from '../lib/http-error.js'
import { type AiProvider, aiProviders } from './providers.js'

const TIMEOUT_MS = 45_000

type ObjectRequest<T extends z.ZodType> = {
  /** Our own instructions */
  system: string
  /** Text from the user. Never put it in `system`. */
  prompt: string
  /** The shape of the answer. Use nullable fields, not optional ones. */
  schema: T
}

class ProviderError extends Error {
  constructor(
    message: string,
    readonly status?: number,
  ) {
    super(message)
  }
}

// Only the parts of the response that we read
const completionSchema = z.object({
  choices: z
    .array(z.object({ message: z.object({ content: z.string() }) }))
    .min(1),
})

const errorBodySchema = z.object({ error: z.object({ message: z.string() }) })

/** Asks the AI for an answer in the given shape, trying each provider in order. */
export async function generateObject<T extends z.ZodType>(
  request: ObjectRequest<T>,
): Promise<z.infer<T>> {
  if (aiProviders.length === 0) {
    throw new HttpError(503, 'AI_NOT_CONFIGURED', 'AI is not set up.')
  }

  let onlyRateLimits = true
  for (const provider of aiProviders) {
    try {
      return await askProvider(provider, request)
    } catch (error) {
      if (!(error instanceof ProviderError)) throw error
      if (error.status !== 429) onlyRateLimits = false
      console.warn(
        `AI provider ${provider.name} (${provider.model}) failed: ${error.message}`,
      )
    }
  }

  throw onlyRateLimits
    ? new HttpError(429, 'AI_LIMIT_REACHED', 'The AI limit is reached.')
    : new HttpError(502, 'AI_UNAVAILABLE', 'The AI did not answer.')
}

/** One request to one provider. Every failure is a ProviderError. */
export async function askProvider<T extends z.ZodType>(
  provider: AiProvider,
  { system, prompt, schema }: ObjectRequest<T>,
): Promise<z.infer<T>> {
  const requestBody = JSON.stringify({
    model: provider.model,
    messages: [
      { role: 'system', content: system },
      { role: 'user', content: prompt },
    ],
    // Less thinking: faster, and uses fewer tokens of the free limit
    reasoning_effort: 'low',
    response_format: {
      type: 'json_schema',
      json_schema: {
        name: 'answer',
        strict: true,
        schema: z.toJSONSchema(schema),
      },
    },
    ...provider.extraBody,
  })

  let status: number
  let body: unknown
  try {
    const response = await fetch(provider.url, {
      method: 'POST',
      headers: {
        Authorization: `Bearer ${provider.apiKey}`,
        'Content-Type': 'application/json',
      },
      body: requestBody,
      signal: AbortSignal.timeout(TIMEOUT_MS),
    })
    status = response.status
    // An error page can be HTML instead of JSON
    body = await response.json().catch((error: unknown) => {
      if (error instanceof SyntaxError) return null
      throw error
    })
  } catch (error) {
    // No connection, or the timeout
    throw new ProviderError(
      error instanceof Error ? error.message : 'No answer',
    )
  }

  // OpenRouter can also send an error with status 200
  const failure = errorBodySchema.safeParse(body)
  if (status !== 200 || failure.success) {
    const reason = failure.success ? failure.data.error.message : 'no details'
    throw new ProviderError(`${status}: ${reason}`, status)
  }

  const completion = completionSchema.safeParse(body)
  if (!completion.success) throw new ProviderError('Unexpected response')

  // The model can still make mistakes, so its answer is checked like user input
  const answer = schema.safeParse(
    parseJson(completion.data.choices[0].message.content),
  )
  if (!answer.success) throw new ProviderError('Answer has the wrong shape')
  return answer.data
}

function parseJson(text: string): unknown {
  try {
    return JSON.parse(text)
  } catch {
    return null
  }
}
