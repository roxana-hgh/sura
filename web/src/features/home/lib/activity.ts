import type { ReviewDay } from '@/features/review/lib/reviews-api'

export type Activity = {
  /** Knowledge items and grammar topics */
  added: { createdAt: string }[]
  reviewDays: ReviewDay[]
}

export type Day = {
  date: Date
  /** New items and topics */
  added: number
  /** Items that were reviewed */
  reviewed: number
  isToday: boolean
}

// In the time zone of the user: their day ends at their own midnight
function countByDay({ added, reviewDays }: Activity) {
  const counts = new Map<string, { added: number; reviewed: number }>()
  const on = (date: Date) => {
    const day = date.toDateString()
    const count = counts.get(day) ?? { added: 0, reviewed: 0 }
    counts.set(day, count)
    return count
  }

  for (const { createdAt } of added) on(new Date(createdAt)).added += 1
  for (const { day, count } of reviewDays) {
    // Already a day of the user. `new Date(day)` would read it as UTC, and west
    // of it that is the day before.
    const [year, month, date] = day.split('-').map(Number)
    on(new Date(year, month - 1, date)).reviewed += count
  }
  return counts
}

function daysBefore(date: Date, days: number) {
  return new Date(date.getFullYear(), date.getMonth(), date.getDate() - days)
}

/** What was done on each of the last days. Today is the last one. */
export function activityPerDay(
  activity: Activity,
  length: number,
  today = new Date(),
): Day[] {
  const counts = countByDay(activity)
  return Array.from({ length }, (_, index) => {
    const date = daysBefore(today, length - 1 - index)
    return {
      date,
      added: 0,
      reviewed: 0,
      ...counts.get(date.toDateString()),
      isToday: index === length - 1,
    }
  })
}

export function isActive({ added, reviewed }: Day) {
  return added > 0 || reviewed > 0
}

/**
 * Days in a row with something new or a review, up to today. Today is not over
 * yet, so without anything it does not count, but it also does not break the
 * streak.
 */
export function countStreak(activity: Activity, today = new Date()) {
  const counts = countByDay(activity)
  const hasAny = (days: number) =>
    counts.has(daysBefore(today, days).toDateString())

  const start = hasAny(0) ? 0 : 1
  let end = start
  while (hasAny(end)) end += 1
  return end - start
}
