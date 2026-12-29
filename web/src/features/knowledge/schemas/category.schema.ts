import { z } from 'zod'
import { categoryColors } from '../lib/category-colors'

export const categorySchema = z.object({
  name: z.string().trim().min(1).max(40),
  color: z.enum(categoryColors),
})

export type CategoryValues = z.infer<typeof categorySchema>
