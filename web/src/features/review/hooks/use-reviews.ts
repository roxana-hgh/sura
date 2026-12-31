import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { useCurrentUser } from '@/features/auth/hooks/use-current-user'
import type { ReviewCard } from '../lib/review-session'
import * as reviewsApi from '../lib/reviews-api'

// With the user id, so the next person who logs in never sees cached data
export function useReviewsKey() {
  return ['reviews', useCurrentUser().id]
}

/** The cards of the next session. A running session keeps its own copy. */
export function useDueCards() {
  return useQuery({
    queryKey: [...useReviewsKey(), 'due'],
    queryFn: reviewsApi.getDueCards,
  })
}

/** A mutation, because each click asks for new cards and nothing is kept */
export function useLoadPractice() {
  return useMutation({ mutationFn: reviewsApi.getPracticeCards })
}

/** What was forgotten and known today, and when the next review is */
export function useToday() {
  return useQuery({
    queryKey: [...useReviewsKey(), 'today'],
    queryFn: reviewsApi.getToday,
  })
}

export function useReviewDays() {
  return useQuery({
    queryKey: [...useReviewsKey(), 'days'],
    queryFn: reviewsApi.getReviewDays,
  })
}

export function useAddReview() {
  const queryClient = useQueryClient()
  const queryKey = useReviewsKey()

  return useMutation({
    mutationFn: reviewsApi.addReview,
    onSuccess: (_, { itemId }) => {
      // Gone at once, so the end of a session never shows an answered card as due
      queryClient.setQueryData<ReviewCard[]>([...queryKey, 'due'], (cards) =>
        cards?.filter(({ id }) => id !== itemId),
      )
      // Not returned: the next card does not wait for the lists
      void queryClient.invalidateQueries({ queryKey })
    },
  })
}
