import { env } from '../config/env.js'

export type AiProvider = {
  name: string
  url: string
  apiKey: string
  model: string
  /** Fields that only this provider understands */
  extraBody?: Record<string, unknown>
}

// These write good Persian without thinking first, which is much faster.
// Test a model before adding it: Nemotron writes broken Persian that way.
const modelsWithoutThinking = ['particle-ai/particle-1:free']

// Both speak the same "chat completions" format, so one client is enough.
// The order matters: the next one is only used when the one before it fails.
export const aiProviders: AiProvider[] = []

if (env.GROQ_API_KEY) {
  aiProviders.push({
    name: 'groq',
    url: 'https://api.groq.com/openai/v1/chat/completions',
    apiKey: env.GROQ_API_KEY,
    model: env.GROQ_MODEL,
  })
}

if (env.OPENROUTER_API_KEY) {
  for (const model of env.OPENROUTER_MODELS) {
    aiProviders.push({
      name: 'openrouter',
      url: 'https://openrouter.ai/api/v1/chat/completions',
      apiKey: env.OPENROUTER_API_KEY,
      model,
      // Only use hosts that really support our JSON schema
      extraBody: {
        provider: { require_parameters: true },
        ...(modelsWithoutThinking.includes(model) && {
          reasoning_effort: undefined,
          reasoning: { enabled: false },
        }),
      },
    })
  }
}
