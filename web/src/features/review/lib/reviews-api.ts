import { api, errorStatus } from '@/lib/api'
import type { ReviewCard } from './review-session'

/** The id is chosen here, so sending an answer again cannot count it twice */
export type ReviewAnswer = {
  id: string
  itemId: string
  result: 'forgot' | 'gotIt'
}

/** A day with reviews. `day` is a calendar day of the user: "2026-12-31" */
export type ReviewDay = { day: string; count: number }

/** Item ids in the order of the answers */
export type Today = {
  forgot: string[]
  gotIt: string[]
  /** A calendar day. Null when nothing comes later. */
  nextDueOn: string | null
}

// The API needs it to know which day it is for the user
function withTimeZone() {
  const { timeZone } = Intl.DateTimeFormat().resolvedOptions()
  return { headers: { 'X-Time-Zone': timeZone } }
}

/** The cards of the next session */
export async function getDueCards() {
  return (await api.get<ReviewCard[]>('/reviews/due', withTimeZone())).data
}

/** forgotten: what was forgotten today. mixed: a bit of everything. */
export type PracticeKind = 'forgotten' | 'mixed'

/** Cards for extra practice, others each time */
export async function getPracticeCards(cards: PracticeKind) {
  const { data } = await api.get<ReviewCard[]>('/reviews/practice', {
    ...withTimeZone(),
    params: { cards },
  })
  return data
}

export async function getToday() {
  return (await api.get<Today>('/reviews/today', withTimeZone())).data
}

/** Oldest first, only days with a review */
export async function getReviewDays() {
  return (await api.get<ReviewDay[]>('/reviews/days')).data
}

export async function addReview(answer: ReviewAnswer) {
  try {
    await api.post('/reviews', answer, withTimeZone())
  } catch (error) {
    // The item was deleted, for example in another tab. Go on with the next one.
    if (errorStatus(error) !== 404) throw error
  }
}
