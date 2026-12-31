import type { KnowledgeItem } from '@/features/knowledge/lib/knowledge'

/** What a card needs from an item. It always has a meaning or a translation. */
export type ReviewCard = Pick<
  KnowledgeItem,
  'id' | 'term' | 'pronunciation' | 'meaning' | 'translation' | 'examples'
> & {
  /** What the card shows first. The API chooses it. */
  direction: 'termToMeaning' | 'meaningToTerm'
}

export type ReviewSession = {
  /** The cards that are left. The first one is on the screen. */
  queue: ReviewCard[]
  total: number
  /** Answers so far, also those of cards that came back */
  answers: number
  /** Extra cards, not the ones that are due */
  isPractice: boolean
  /** Ids of the cards that were forgotten the first time */
  forgotten: string[]
}

export function startSession(
  cards: ReviewCard[],
  isPractice = false,
): ReviewSession {
  return {
    queue: cards,
    total: cards.length,
    answers: 0,
    isPractice,
    forgotten: [],
  }
}

/** A forgotten card comes back once, at the end of the same session. */
export function answerCard(
  session: ReviewSession,
  isRemembered: boolean,
): ReviewSession {
  const [card, ...rest] = session.queue
  if (!card) return session
  const comesBack = !isRemembered && !session.forgotten.includes(card.id)

  return {
    ...session,
    queue: comesBack ? [...rest, card] : rest,
    answers: session.answers + 1,
    forgotten: comesBack ? [...session.forgotten, card.id] : session.forgotten,
  }
}
