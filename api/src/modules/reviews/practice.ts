// Chooses the cards of extra practice. As in schedule.ts, no database here.

const PRACTICE_CARDS = 10
/** Known items that come back early, as a surprise */
const SURPRISES = 3
/** From this many "Got it" in a row an item counts as known */
const KNOWN_FROM_STEP = 2

type Candidate = { id: string; reviewStep: number; reviewDueOn: Date | null }

/**
 * Mostly weak items, a few known ones, and new ones when these are not enough.
 * With only a few items, all of them. New items come in the order they are given.
 */
export function pickPractice(
  candidates: Candidate[],
  random = Math.random,
): string[] {
  const mixed = shuffle(candidates, random)
  const reviewed = mixed.filter(({ reviewDueOn }) => reviewDueOn)
  const known = reviewed.filter((item) => item.reviewStep >= KNOWN_FROM_STEP)
  const weak = reviewed
    .filter((item) => item.reviewStep < KNOWN_FROM_STEP)
    // The forgotten ones first
    .sort((a, b) => a.reviewStep - b.reviewStep)
  const fresh = candidates.filter(({ reviewDueOn }) => !reviewDueOn)

  const surprises = known.slice(0, SURPRISES)
  const picked = [
    ...surprises,
    ...weak.slice(0, PRACTICE_CARDS - surprises.length),
    ...fresh,
    ...known.slice(SURPRISES),
  ].slice(0, PRACTICE_CARDS)

  return shuffle(picked, random).map(({ id }) => id)
}

/** A new list in random order (Fisher-Yates) */
export function shuffle<T>(list: T[], random = Math.random): T[] {
  const result = [...list]
  for (let i = result.length - 1; i > 0; i--) {
    const j = Math.floor(random() * (i + 1))
    ;[result[i], result[j]] = [result[j]!, result[i]!]
  }
  return result
}
