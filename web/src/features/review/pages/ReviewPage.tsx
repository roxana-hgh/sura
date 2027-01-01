import { useState } from 'react'
import { useTranslation } from 'react-i18next'
import { Link } from 'react-router'
import { PageHeader } from '@/components/common/PageHeader'
import { Button, buttonVariants } from '@/components/ui/button'
import { Skeleton } from '@/components/ui/skeleton'
import { useKnowledge } from '@/features/knowledge/hooks/use-knowledge'
import { daysUntil } from '@/lib/calendar-day'
import { ReviewCardView } from '../components/ReviewCardView'
import { ReviewMessage } from '../components/ReviewMessage'
import { ReviewProgress } from '../components/ReviewProgress'
import { TodaySummary } from '../components/TodaySummary'
import { useDueCards, useLoadPractice, useToday } from '../hooks/use-reviews'
import {
  answerCard,
  startSession,
  type ReviewSession,
} from '../lib/review-session'
import type { PracticeKind } from '../lib/reviews-api'

export function ReviewPage() {
  const { t, i18n } = useTranslation()
  const { data: dueCards, isError, refetch } = useDueCards()
  // Here, so it is up to date when the last card is answered
  const { data: today } = useToday()
  const { items } = useKnowledge()
  const practice = useLoadPractice()
  // Only items with a meaning or a translation can be a card
  const canPractice =
    items?.some(({ meaning, translation }) => meaning || translation) ?? true
  // Stays after the last card, for the message at the end
  const [session, setSession] = useState<ReviewSession | null>(null)
  const card = session?.queue[0]
  // Why the last click on a practice button did not start a session
  const practiceProblem = practice.isError
    ? t('review.loadFailed')
    : practice.data?.length === 0
      ? t('review.practice.empty')
      : undefined

  function startPractice(kind: PracticeKind) {
    practice.mutate(kind, {
      onSuccess: (cards) => {
        if (cards.length > 0) setSession(startSession(cards, true))
      },
    })
  }

  function nextReview() {
    if (!today?.nextDueOn) return t('review.empty.description')
    // "tomorrow", "in 3 days"
    const when = new Intl.RelativeTimeFormat(i18n.language, {
      numeric: 'auto',
    }).format(daysUntil(today.nextDueOn), 'day')
    return t('review.next', { when })
  }

  function message() {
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

    const readyTitle = t('review.start.title', { count: dueCards.length })
    const hasReviewed = today && today.forgot.length + today.gotIt.length > 0
    const restTitle = t(
      hasReviewed ? 'review.doneForToday' : 'review.empty.title',
    )
    const hasDue = dueCards.length > 0

    return (
      <ReviewMessage
        // A new message after the session, so it takes the focus
        key={session ? 'end' : 'start'}
        takesFocus={session !== null}
        title={
          session
            ? t(session.isPractice ? 'review.practice.end' : 'review.end', {
                count: session.total,
              })
            : hasDue
              ? readyTitle
              : restTitle
        }
        description={
          !hasDue
            ? nextReview()
            : session
              ? readyTitle
              : t('review.start.description')
        }
      >
        <div className="mt-5 flex flex-wrap justify-center gap-2">
          {hasDue && (
            <Button
              size="lg"
              onClick={() => {
                // An old problem does not belong to the end of this session
                practice.reset()
                setSession(startSession(dueCards))
              }}
            >
              {t('review.start.action')}
            </Button>
          )}
          {canPractice ? (
            <Button
              size="lg"
              variant="secondary"
              disabled={practice.isPending}
              isLoading={practice.isPending && practice.variables === 'mixed'}
              onClick={() => startPractice('mixed')}
            >
              {t('review.practice.more')}
            </Button>
          ) : (
            <Link
              to="/knowledge"
              className={buttonVariants({ variant: 'secondary', size: 'lg' })}
            >
              {t('review.empty.action')}
            </Link>
          )}
        </div>
        {practiceProblem && practice.variables === 'mixed' && (
          <p role="alert" className="mt-3 text-sm text-destructive">
            {practiceProblem}
          </p>
        )}
      </ReviewMessage>
    )
  }

  return (
    <>
      <PageHeader
        title={t('pages.review.title')}
        description={t('pages.review.description')}
      />
      <div className="mx-auto mt-5 max-w-2xl">
        {session && card ? (
          <>
            <ReviewProgress
              done={session.total - session.queue.length}
              total={session.total}
            />
            <ReviewCardView
              // Not the card id: the last card can come back right after itself
              key={session.answers}
              card={card}
              isRepeat={session.forgotten.includes(card.id)}
              onAnswer={(isRemembered) =>
                setSession(answerCard(session, isRemembered))
              }
            />
          </>
        ) : (
          <div className="space-y-3.5">
            {message()}
            <TodaySummary
              onPractice={() => startPractice('forgotten')}
              isLoadingPractice={
                practice.isPending && practice.variables === 'forgotten'
              }
              practiceProblem={
                practice.variables === 'forgotten' ? practiceProblem : undefined
              }
            />
          </div>
        )}
      </div>
    </>
  )
}
