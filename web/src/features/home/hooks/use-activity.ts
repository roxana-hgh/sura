import { useTopics } from '@/features/grammar/hooks/use-grammar'
import { useKnowledge } from '@/features/knowledge/hooks/use-knowledge'
import { useReviewDays } from '@/features/review/hooks/use-reviews'
import type { Activity } from '../lib/activity'

/**
 * Everything that counts as learning on a day: new knowledge items, new grammar
 * topics and reviews. Undefined until all are here, because a part of them would
 * show a wrong streak.
 */
export function useActivity() {
  const { items, isError: itemsFailed } = useKnowledge()
  const topics = useTopics()
  const reviewDays = useReviewDays()
  const activity: Activity | undefined =
    items && topics.data && reviewDays.data
      ? { added: [...items, ...topics.data], reviewDays: reviewDays.data }
      : undefined

  return {
    activity,
    isError: !activity && (itemsFailed || topics.isError || reviewDays.isError),
    /** Not for the knowledge: Home has its own message for that */
    retry() {
      if (topics.isError) void topics.refetch()
      if (reviewDays.isError) void reviewDays.refetch()
    },
  }
}
