import { useTranslation } from 'react-i18next'
import { Panel } from '@/components/common/Panel'
import { Button } from '@/components/ui/button'
import { Skeleton } from '@/components/ui/skeleton'
import { ItemList } from '@/features/knowledge/components/ItemList'
import { useKnowledge } from '@/features/knowledge/hooks/use-knowledge'
import { useToday } from '../hooks/use-reviews'

type Props = {
  /** Starts a session with the forgotten items */
  onPractice: () => void
  isLoadingPractice: boolean
  /** Why practice did not start, next to the button */
  practiceProblem?: string
}

/** What was forgotten and what was known today. Nothing before the first card. */
export function TodaySummary({
  onPractice,
  isLoadingPractice,
  practiceProblem,
}: Props) {
  const { t } = useTranslation()
  const { data: today, isError: todayFailed, refetch } = useToday()
  const { items, categories, isError: knowledgeFailed, retry } = useKnowledge()

  if (!today || !items || !categories) {
    if (!todayFailed && !knowledgeFailed) {
      return (
        // Only visible when loading is slow
        <div
          role="status"
          className="animate-in delay-300 duration-300 fill-mode-both fade-in-0"
        >
          <span className="sr-only">{t('common.loading')}</span>
          <Skeleton className="h-28 rounded-2xl" />
        </div>
      )
    }
    return (
      <div role="alert" className="py-6 text-center">
        <p className="mb-3 text-sm text-muted-foreground">
          {t('review.today.loadFailed')}
        </p>
        <Button
          variant="secondary"
          onClick={() => {
            if (todayFailed) void refetch()
            retry()
          }}
        >
          {t('common.retry')}
        </Button>
      </div>
    )
  }

  // In the order of the answers
  const byId = new Map(items.map((item) => [item.id, item]))
  const lists = (['forgot', 'gotIt'] as const).map((result) => ({
    result,
    items: today[result].flatMap((id) => byId.get(id) ?? []),
  }))

  return lists.map(
    ({ result, items }) =>
      items.length > 0 && (
        <Panel
          key={result}
          title={t(`review.today.${result}`)}
          action={
            <span className="text-sm text-muted-foreground tabular-nums">
              {t('review.today.count', { count: items.length })}
            </span>
          }
        >
          <ItemList items={items} categories={categories} />
          {result === 'forgot' && (
            <>
              <Button
                variant="secondary"
                className="mt-4"
                isLoading={isLoadingPractice}
                onClick={onPractice}
              >
                {t('review.practice.these')}
              </Button>
              {practiceProblem && (
                <p role="alert" className="mt-3 text-sm text-destructive">
                  {practiceProblem}
                </p>
              )}
            </>
          )}
        </Panel>
      ),
  )
}
