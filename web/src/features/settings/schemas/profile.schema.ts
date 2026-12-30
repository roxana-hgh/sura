import { z } from 'zod'
import { cefrLevels, genders } from '@/lib/profile-options'

/** What is wrong with a date of birth, or null. An empty one is fine. */
export function birthDateProblem(date: string) {
  if (!date) return null
  if (!/^\d{4}-\d{2}-\d{2}$/.test(date)) return 'incomplete'
  // For example 31 February
  if (!z.iso.date().safeParse(date).success) return 'impossible'
  if (date < '1900-01-01') return 'tooEarly'
  if (date > new Date().toISOString().slice(0, 10)) return 'inFuture'
  return null
}

// Only the name is required. The API has the same rules and checks them again.
export const profileSchema = z.object({
  name: z.string().trim().min(1).max(100),
  /** "1995-03-21", or an empty string when it is not set */
  birthDate: z.string().refine((date) => !birthDateProblem(date)),
  gender: z.enum(genders).nullable(),
  level: z.enum(cefrLevels).nullable(),
})

export type ProfileValues = z.infer<typeof profileSchema>
