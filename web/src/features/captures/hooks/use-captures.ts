import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { useCurrentUser } from '@/features/auth/hooks/use-current-user'
import * as capturesApi from '../lib/captures-api'

// With the user id, so the next person who logs in never sees cached data
export function useCapturesKey() {
  return ['captures', useCurrentUser().id]
}

/** Everything in the Inbox, newest first. */
export function useCaptures() {
  return useQuery({
    queryKey: useCapturesKey(),
    queryFn: capturesApi.getCaptures,
  })
}

export function useAddCapture() {
  const queryClient = useQueryClient()
  const queryKey = useCapturesKey()

  return useMutation({
    mutationFn: capturesApi.createCapture,
    // Not returned: the text is saved, so the bar does not wait for the list
    onSuccess: () => void queryClient.invalidateQueries({ queryKey }),
  })
}

export function useDeleteCapture() {
  const queryClient = useQueryClient()
  const queryKey = useCapturesKey()

  return useMutation({
    mutationFn: capturesApi.deleteCapture,
    // Returned, so the dialog stays open until the list is up to date
    onSuccess: () => queryClient.invalidateQueries({ queryKey }),
  })
}
