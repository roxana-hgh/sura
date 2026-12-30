import { z } from 'zod'

export const idSchema = z.uuid()

export const captureSchema = z.object({
  // The web app chooses the id, so sending the same capture again after a lost
  // answer cannot store it twice.
  id: idSchema,
  // Stored exactly as written, so it is not trimmed
  text: z
    .string()
    .max(10_000)
    .refine((text) => text.trim() !== '', 'Must not be empty'),
})

export type CaptureInput = z.infer<typeof captureSchema>
