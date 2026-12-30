/** A knowledge item or a grammar topic */
type Added = { createdAt: string }

export type Day = { date: Date; count: number; isToday: boolean }

// In the time zone of the user: their day ends at their own midnight
function countByDay(added: Added[]) {
  const counts = new Map<string, number>()
  for (const { createdAt } of added) {
    const day = new Date(createdAt).toDateString()
    counts.set(day, (counts.get(day) ?? 0) + 1)
  }
  return counts
}

function daysBefore(date: Date, days: number) {
  return new Date(date.getFullYear(), date.getMonth(), date.getDate() - days)
}

/** How much was added on each of the last days. Today is the last one. */
export function addedPerDay(
  added: Added[],
  length: number,
  today = new Date(),
): Day[] {
  const counts = countByDay(added)
  return Array.from({ length }, (_, index) => {
    const date = daysBefore(today, length - 1 - index)
    return {
      date,
      count: counts.get(date.toDateString()) ?? 0,
      isToday: index === length - 1,
    }
  })
}

/**
 * Days in a row with something new, up to today. Today is not over yet, so
 * without anything it does not count, but it also does not break the streak.
 */
export function countStreak(added: Added[], today = new Date()) {
  const counts = countByDay(added)
  const hasAny = (days: number) =>
    counts.has(daysBefore(today, days).toDateString())

  const start = hasAny(0) ? 0 : 1
  let end = start
  while (hasAny(end)) end += 1
  return end - start
}
