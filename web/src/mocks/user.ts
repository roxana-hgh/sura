// Temporary profile. Name, level and language come from the API in Phase 2,
// activity in Phase 6.
export const cefrLevels = ['A1', 'A2', 'B1', 'B2', 'C1', 'C2'] as const

export const user = {
  name: 'Roxana',
  level: 'B1' as (typeof cefrLevels)[number],
  targetLanguage: 'en',
  /** One entry per day, oldest first. The last one is today. */
  activity: [
    true,
    true,
    false,
    true,
    true,
    true,
    false,
    true,
    true,
    true,
    true,
    true,
  ],
}
