import { z } from 'zod'
import { CategoryColor } from '../generated/prisma/enums.js'

// Parts that more than one module needs.

/** An empty text field is stored as null */
export const optionalText = (max: number) =>
  z
    .string()
    .trim()
    .max(max)
    .nullish()
    .transform((text) => text || null)

export const categorySchema = z.object({
  name: z.string().trim().min(1).max(40),
  color: z.enum(CategoryColor),
})

export type CategoryInput = z.infer<typeof categorySchema>
