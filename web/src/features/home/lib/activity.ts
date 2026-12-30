import type { KnowledgeItem } from '@/features/knowledge/lib/knowledge'

type AddedItem = Pick<KnowledgeItem, 'createdAt'>

export type Day = { date: Date; count: number; isToday: boolean }

// In the time zone of the user: their day ends at their own midnight
function countByDay(items: AddedItem[]) {
  const counts = new Map<string, number>()
  for (const { createdAt } of items) {
    const day = new Date(createdAt).toDateString()
    counts.set(day, (counts.get(day) ?? 0) + 1)
  }
  return counts
}

function daysBefore(date: Date, days: number) {
  return new Date(date.getFullYear(), date.getMonth(), date.getDate() - days)
}

/** How many items were added on each of the last days. Today is the last one. */
export function addedPerDay(
  items: AddedItem[],
  length: number,
  today = new Date(),
): Day[] {
  const counts = countByDay(items)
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
 * Days in a row with a new item, up to today. Today is not over yet, so without
 * an item it does not count, but it also does not break the streak.
 */
export function countStreak(items: AddedItem[], today = new Date()) {
  const counts = countByDay(items)
  const hasItem = (days: number) =>
    counts.has(daysBefore(today, days).toDateString())

  const start = hasItem(0) ? 0 : 1
  let end = start
  while (hasItem(end)) end += 1
  return end - start
}
