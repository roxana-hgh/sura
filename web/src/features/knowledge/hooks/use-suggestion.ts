import { useQuery } from '@tanstack/react-query'
import { useCurrentUser } from '@/features/auth/hooks/use-current-user'
import { suggestItem } from '../lib/knowledge-api'

/**
 * What the AI suggests for a term. The AI limit is small, so it is only asked
 * once: the same term gets the last answer for half an hour.
 */
export function useSuggestion(term: string) {
  return useQuery({
    queryKey: ['suggestion', useCurrentUser().id, term],
    queryFn: () => suggestItem(term),
    staleTime: Infinity,
    gcTime: 30 * 60_000,
    // After an error only the user decides to ask again
    retry: false,
    refetchOnWindowFocus: false,
    refetchOnReconnect: false,
  })
}
