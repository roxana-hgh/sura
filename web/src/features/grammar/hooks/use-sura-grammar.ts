import { useQuery } from '@tanstack/react-query'
import { useCurrentUser } from '@/features/auth/hooks/use-current-user'
import { identifyTopic, suggestTopic } from '../lib/grammar-api'

// The AI limit is small, so the same question gets the last answer for half
// an hour, and after an error only the user asks again
const askOnce = {
  staleTime: Infinity,
  gcTime: 30 * 60_000,
  retry: false,
  refetchOnWindowFocus: false,
  refetchOnReconnect: false,
} as const

/** The grammar point of a text, and the user's own topic about it */
export function useIdentifiedTopic(text: string, context?: string) {
  return useQuery({
    queryKey: ['grammar-identify', useCurrentUser().id, text, context ?? null],
    queryFn: () => identifyTopic(text, context),
    ...askOnce,
  })
}

/** What Sura writes for a new topic. Asked only when enabled. */
export function useTopicSuggestion(title: string | null) {
  return useQuery({
    queryKey: ['grammar-suggestion', useCurrentUser().id, title],
    queryFn: () => suggestTopic(title ?? ''),
    enabled: title !== null,
    ...askOnce,
  })
}
