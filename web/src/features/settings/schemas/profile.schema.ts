import { z } from 'zod'
import { cefrLevels, genders } from '@/lib/profile-options'

export const minBirthDate = '1900-01-01'

export function today() {
  return new Date().toISOString().slice(0, 10)
}

// Only the name is required. The API has the same rules and checks them again.
export const profileSchema = z.object({
  name: z.string().trim().min(1).max(100),
  /** "1995-03-21", or an empty string when it is not set */
  birthDate: z
    .literal('')
    .or(z.iso.date().refine((date) => date >= minBirthDate && date <= today())),
  gender: z.enum(genders).nullable(),
  level: z.enum(cefrLevels).nullable(),
})

export type ProfileValues = z.infer<typeof profileSchema>
