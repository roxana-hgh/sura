import { z } from 'zod'

// The password limits are the defaults of Better Auth, which checks them again.
export const registerSchema = z.object({
  name: z.string().trim().min(1),
  email: z.email(),
  password: z.string().min(8).max(128),
})

export type RegisterValues = z.infer<typeof registerSchema>
