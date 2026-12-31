import { api, errorStatus } from '@/lib/api'
import type { ReviewCard } from './review-session'

/** The id is chosen here, so sending an answer again cannot count it twice */
export type ReviewAnswer = {
  id: string
  itemId: string
  result: 'forgot' | 'gotIt'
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

export async function addReview(answer: ReviewAnswer) {
  try {
    await api.post('/reviews', answer, withTimeZone())
  } catch (error) {
    // The item was deleted, for example in another tab. Go on with the next one.
    if (errorStatus(error) !== 404) throw error
  }
}
