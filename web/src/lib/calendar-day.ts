// Calendar days of the user, as the API sends them: "2026-12-31"

/**
 * Midnight of that day for the user. `new Date(day)` would read it as UTC, and
 * west of it that is the day before.
 */
export function dateOf(day: string) {
  const [year, month, date] = day.split('-').map(Number)
  return new Date(year, month - 1, date)
}

/** 1 for tomorrow */
export function daysUntil(day: string, now = new Date()) {
  const today = new Date(now.getFullYear(), now.getMonth(), now.getDate())
  // Rounded, because a day is 23 or 25 hours long when the clocks change
  return Math.round((dateOf(day).getTime() - today.getTime()) / 86_400_000)
}
