// Sends one small request to every provider that has a key: npm run ai:check
import { z } from 'zod'
import { askProvider } from './generate-object.js'
import { aiProviders } from './providers.js'

if (aiProviders.length === 0) console.log('No AI key in api/.env')

for (const provider of aiProviders) {
  const label = `${provider.name} (${provider.model})`
  const start = Date.now()
  try {
    const answer = await askProvider(provider, {
      system: 'You explain English to learners in simple English.',
      prompt: 'get around to',
      schema: z.object({
        meaning: z.string(),
        example: z.string(),
        partOfSpeech: z.enum(['noun', 'verb']).nullable(),
      }),
    })
    console.log(`OK ${label} in ${Date.now() - start} ms`, answer)
  } catch (error) {
    console.error(
      `FAILED ${label}:`,
      error instanceof Error ? error.message : error,
    )
    process.exitCode = 1
  }
}
