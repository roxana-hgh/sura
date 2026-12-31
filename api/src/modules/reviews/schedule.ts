import type { ReviewResult } from '../../generated/prisma/enums.js'

// When an item comes back. Only plain rules, no database, so they are easy to
// test. A day is a Date at midnight UTC, the way Prisma reads a `@db.Date`.

/** Days until the next review, after 1, 2, 3, ... "Got it" in a row */
const intervals = [1, 3, 7, 14, 30, 60]

export type Schedule = {
  /** How many times in a row the user remembered it */
  reviewStep: number
  /** Null for an item that was never reviewed */
  reviewDueOn: Date | null
}

/**
 * Only the first answer of the day counts. A forgotten card comes back in the
 * same session, but that second answer is practice and changes nothing.
 */
export function nextSchedule(
  current: Schedule,
  result: ReviewResult,
  today: Date,
): Schedule {
  if (current.reviewDueOn && current.reviewDueOn > today) return current

  if (result === 'forgot') {
    return { reviewStep: 0, reviewDueOn: addDays(today, 1) }
  }
  const reviewStep = Math.min(current.reviewStep + 1, intervals.length)
  return {
    reviewStep,
    reviewDueOn: addDays(today, intervals[reviewStep - 1]!),
  }
}

/** The calendar day it is now for someone in this time zone */
export function todayIn(timeZone: string, now = new Date()): Date {
  // This locale writes a date as 2026-12-31
  const day = new Intl.DateTimeFormat('en-CA', {
    timeZone,
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
  }).format(now)
  return new Date(day)
}

function addDays(day: Date, count: number) {
  const result = new Date(day)
  result.setUTCDate(result.getUTCDate() + count)
  return result
}
