import { useTopics } from '@/features/grammar/hooks/use-grammar'
import { useKnowledge } from '@/features/knowledge/hooks/use-knowledge'

/**
 * Everything that counts as learning on a day: new knowledge items and new
 * grammar topics. Undefined until both are here, because half of them would
 * show a wrong streak.
 */
export function useAdditions() {
  const { items, isError: itemsFailed } = useKnowledge()
  const topics = useTopics()
  const added = items && topics.data && [...items, ...topics.data]

  return {
    added,
    isError: !added && (itemsFailed || topics.isError),
    retryTopics: () => void topics.refetch(),
  }
}
