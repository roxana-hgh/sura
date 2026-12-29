import { z } from 'zod'

const envSchema = z.object({
  DATABASE_URL: z.url({ protocol: /^postgres(ql)?$/ }),
  PORT: z.coerce.number().int().min(1).max(65535).default(3000),
  // Signs the session cookies.
  BETTER_AUTH_SECRET: z.string().min(32),
  // The address the browser uses. Requests from other origins are rejected.
  BETTER_AUTH_URL: z.url({ protocol: /^https?$/ }),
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
