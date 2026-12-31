import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { useCurrentUser } from '@/features/auth/hooks/use-current-user'
import type { ReviewCard } from '../lib/review-session'
import * as reviewsApi from '../lib/reviews-api'

// With the user id, so the next person who logs in never sees cached data
export function useDueKey() {
  return ['reviews', useCurrentUser().id, 'due']
}

/** The cards of the next session. A running session keeps its own copy. */
export function useDueCards() {
  return useQuery({ queryKey: useDueKey(), queryFn: reviewsApi.getDueCards })
}

export function useAddReview() {
  const queryClient = useQueryClient()
  const queryKey = useDueKey()

  return useMutation({
    mutationFn: reviewsApi.addReview,
    onSuccess: (_, { itemId }) => {
      // Gone at once, so the end of a session never shows an answered card as due
      queryClient.setQueryData<ReviewCard[]>(queryKey, (cards) =>
        cards?.filter(({ id }) => id !== itemId),
      )
      // Not returned: the next card does not wait for the list
      void queryClient.invalidateQueries({ queryKey })
    },
  })
}
