import { z } from 'zod'

// Error texts come from i18n in the form, so the schema has no messages.
export const loginSchema = z.object({
  email: z.email(),
  password: z.string().min(1),
})

export type LoginValues = z.infer<typeof loginSchema>
