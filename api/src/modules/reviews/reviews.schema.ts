import { z } from 'zod'
import { ReviewResult } from '../../generated/prisma/enums.js'

export const reviewSchema = z.object({
  // The web app chooses the id, so sending the same answer again after a lost
  // reply cannot count it twice.
  id: z.uuid(),
  itemId: z.uuid(),
  result: z.enum(ReviewResult),
})

/** forgotten: what was forgotten today. mixed: a bit of everything. */
export const practiceSchema = z.object({
  cards: z.enum(['forgotten', 'mixed']),
})

// The `X-Time-Zone` header, for example "Europe/Berlin". It decides which day
// it is for the user.
export const timeZoneSchema = z
  .string()
  .max(100)
  .refine(isTimeZone, 'Unknown time zone')
  .default('UTC')

function isTimeZone(timeZone: string) {
  try {
    new Intl.DateTimeFormat('en', { timeZone })
    return true
  } catch {
    return false
  }
}

export type ReviewInput = z.infer<typeof reviewSchema>
