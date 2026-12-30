import { z } from 'zod'

// An empty line in .env (KEY=) means there is no key
const optionalKey = z
  .string()
  .trim()
  .optional()
  .transform((key) => key || undefined)

const envSchema = z.object({
  DATABASE_URL: z.url({ protocol: /^postgres(ql)?$/ }),
  PORT: z.coerce.number().int().min(1).max(65535).default(3000),
  // Signs the session cookies.
  BETTER_AUTH_SECRET: z.string().min(32),
  // The address the browser uses. Requests from other origins are rejected.
  BETTER_AUTH_URL: z.url({ protocol: /^https?$/ }),
  // AI is optional: the app also starts without these keys.
  // Requests per user per day.
  AI_DAILY_LIMIT: z.coerce.number().int().min(0).default(15),
  GROQ_API_KEY: optionalKey,
  GROQ_MODEL: z.string().min(1).default('openai/gpt-oss-120b'),
  // Both are needed for Cloudflare Workers AI.
  CLOUDFLARE_ACCOUNT_ID: optionalKey,
  CLOUDFLARE_API_TOKEN: optionalKey,
  CLOUDFLARE_MODEL: z.string().min(1).default('@cf/openai/gpt-oss-120b'),
  OPENROUTER_API_KEY: optionalKey,
  // Separated by commas, tried in this order. Free models are often busy.
  OPENROUTER_MODELS: z
    .string()
    .default('particle-ai/particle-1:free,nvidia/nemotron-3.5-super-vl:free')
    .transform((models) => models.split(',').map((model) => model.trim()))
    .pipe(z.array(z.string().min(1))),
})

const result = envSchema.safeParse(process.env)

if (!result.success) {
  // Lists the variable names and problems, never the values.
  console.error(
    `Invalid environment variables. Check api/.env\n${z.prettifyError(result.error)}`,
  )
  process.exit(1)
}

export const env = result.data
