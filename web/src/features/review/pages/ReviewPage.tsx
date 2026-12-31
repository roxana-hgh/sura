import { useState } from 'react'
import { useTranslation } from 'react-i18next'
import { Link } from 'react-router'
import { PageHeader } from '@/components/common/PageHeader'
import { Button, buttonVariants } from '@/components/ui/button'
import { Skeleton } from '@/components/ui/skeleton'
import { ReviewCardView } from '../components/ReviewCardView'
import { ReviewMessage } from '../components/ReviewMessage'
import { ReviewProgress } from '../components/ReviewProgress'
import { useDueCards } from '../hooks/use-reviews'
import {
  answerCard,
  startSession,
  type ReviewSession,
} from '../lib/review-session'

export function ReviewPage() {
  const { t } = useTranslation()
  const { data: dueCards, isError, refetch } = useDueCards()
  const [session, setSession] = useState<ReviewSession | null>(null)

  function content() {
    if (!session) {
      if (!dueCards) {
        return isError ? (
          <div role="alert" className="py-12 text-center">
            <p className="mb-4 text-sm text-muted-foreground">
              {t('review.loadFailed')}
            </p>
            <Button onClick={() => void refetch()}>{t('common.retry')}</Button>
          </div>
        ) : (
          // Only visible when loading is slow
          <div
            role="status"
            className="animate-in delay-300 duration-300 fill-mode-both fade-in-0"
          >
            <span className="sr-only">{t('review.loading')}</span>
            <Skeleton className="h-80 rounded-2xl" />
          </div>
        )
      }
      if (dueCards.length === 0) {
        return (
          <ReviewMessage
            title={t('review.empty.title')}
            description={t('review.empty.description')}
          >
            <Link
              to="/knowledge"
              className={buttonVariants({
                variant: 'secondary',
                className: 'mt-5',
              })}
            >
              {t('review.empty.action')}
            </Link>
          </ReviewMessage>
        )
      }
      return (
        <ReviewMessage
          title={t('review.start.title', { count: dueCards.length })}
          description={t('review.start.description')}
        >
          <Button
            size="lg"
            className="mt-5"
            onClick={() => setSession(startSession(dueCards))}
          >
            {t('review.start.action')}
          </Button>
        </ReviewMessage>
      )
    }

    const { queue, total, answers, forgotten } = session
    const card = queue[0]

    if (!card) {
      return (
        <ReviewMessage
          takesFocus
          title={t('review.end.title', { count: total })}
        >
          <dl className="mt-5 flex gap-10">
            {[
              { id: 'remembered' as const, count: total - forgotten.length },
              { id: 'learning' as const, count: forgotten.length },
            ].map(({ id, count }) => (
              <div key={id} className="flex flex-col-reverse">
                <dt className="text-xs text-muted-foreground">
                  {t(`review.end.${id}`)}
                </dt>
                <dd className="font-heading text-title font-semibold tabular-nums">
                  {count}
                </dd>
              </div>
            ))}
          </dl>
          <Button size="lg" className="mt-5" onClick={() => setSession(null)}>
            {t('review.end.action')}
          </Button>
        </ReviewMessage>
      )
    }

    return (
      <>
        <ReviewProgress done={total - queue.length} total={total} />
        <ReviewCardView
          // Not the card id: the last card can come back right after itself
          key={answers}
          card={card}
          isRepeat={forgotten.includes(card.id)}
          onAnswer={(isRemembered) =>
            setSession(answerCard(session, isRemembered))
          }
        />
      </>
    )
  }

  return (
    <>
      <PageHeader
        title={t('pages.review.title')}
        description={t('pages.review.description')}
      />
      <div className="mx-auto mt-5 max-w-2xl">{content()}</div>
    </>
  )
}
