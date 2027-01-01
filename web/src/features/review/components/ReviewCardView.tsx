import { useState, type ReactNode } from 'react'
import { useTranslation } from 'react-i18next'
import { Button } from '@/components/ui/button'
import { useAddReview } from '../hooks/use-reviews'
import { focusOnMount } from '../lib/focus-on-mount'
import { hideTerm } from '../lib/hide-term'
import type { ReviewCard } from '../lib/review-session'

type Props = {
  card: ReviewCard
  /** It was forgotten earlier in this session */
  isRepeat: boolean
  /** Runs once the answer is saved */
  onAnswer: (isRemembered: boolean) => void
}

const shownExamples = 2

/**
 * First only one side: the term, or its meaning. The other side comes after the
 * user tried to remember it. Each answer needs a new key: the state here belongs
 * to one answer.
 */
export function ReviewCardView({ card, isRepeat, onAnswer }: Props) {
  const { t } = useTranslation()
  const [isShown, setIsShown] = useState(false)
  // Trying again after an error sends the same id
  const [answerId] = useState(() => crypto.randomUUID())
  const addReview = useAddReview()
  // Stays true until the next card is there, so a double click cannot answer twice
  const isSaving = addReview.isPending || addReview.isSuccess
  // The button that was clicked shows that it is saving
  const savingResult = addReview.isPending
    ? addReview.variables.result
    : undefined
  const isReverse = card.direction === 'meaningToTerm'

  function answer(isRemembered: boolean) {
    addReview.mutate(
      {
        id: answerId,
        itemId: card.id,
        result: isRemembered ? 'gotIt' : 'forgot',
      },
      { onSuccess: () => onAnswer(isRemembered) },
    )
  }

  return (
    <article className="flex min-h-80 flex-col rounded-2xl border bg-card p-4.5 md:p-6">
      <div className="flex flex-1 flex-col items-center justify-center py-4 text-center">
        {isRepeat && (
          <p className="mb-2 text-xs text-muted-foreground">
            {t('review.repeat')}
          </p>
        )}
        <h2
          ref={focusOnMount}
          tabIndex={-1}
          className="w-full max-w-md outline-none"
        >
          {isReverse ? (
            <Meaning card={card} isTermHidden={!isShown} />
          ) : (
            <Term card={card} />
          )}
        </h2>
        {isShown ? (
          <Answer>
            {isReverse ? <Term card={card} /> : <Meaning card={card} />}
            <Examples card={card} />
          </Answer>
        ) : (
          <p className="mt-5 text-sm text-muted-foreground">
            {t(isReverse ? 'review.questionReverse' : 'review.question')}
          </p>
        )}
      </div>
      {addReview.isError && (
        <p role="alert" className="mb-3 text-center text-sm text-destructive">
          {t('common.saveFailed')}
        </p>
      )}
      {isShown ? (
        <div className="mx-auto grid w-full max-w-md grid-cols-2 gap-2">
          <Button
            size="lg"
            variant="secondary"
            disabled={isSaving}
            isLoading={savingResult === 'forgot'}
            onClick={() => answer(false)}
          >
            {t('review.forgot')}
          </Button>
          <Button
            size="lg"
            disabled={isSaving}
            isLoading={savingResult === 'gotIt'}
            onClick={() => answer(true)}
          >
            {t('review.gotIt')}
          </Button>
        </div>
      ) : (
        <Button
          size="lg"
          onClick={() => setIsShown(true)}
          className="mx-auto w-full max-w-md"
        >
          {t('review.show')}
        </Button>
      )}
    </article>
  )
}

function Answer({ children }: { children: ReactNode }) {
  return (
    <div
      ref={focusOnMount}
      tabIndex={-1}
      className="mt-5 w-full max-w-md animate-in border-t pt-5 duration-300 ease-fluid outline-none fade-in-0"
    >
      {children}
    </div>
  )
}

type SideProps = { card: ReviewCard }

// Only spans, because these can be inside the heading

function Term({ card }: SideProps) {
  return (
    <>
      <span
        lang="en"
        dir="auto"
        className="block font-heading text-2xl font-semibold tracking-tight text-balance wrap-break-word"
      >
        {card.term}
      </span>
      {card.pronunciation && (
        <span
          dir="ltr"
          className="mt-1 block text-sm font-normal text-muted-foreground"
        >
          {card.pronunciation}
        </span>
      )}
    </>
  )
}

function Meaning({
  card,
  isTermHidden = false,
}: SideProps & { isTermHidden?: boolean }) {
  const show = (text: string) =>
    isTermHidden ? hideTerm(text, card.term) : text

  return (
    <span className="block space-y-2 text-base font-normal">
      {card.meaning && (
        <span
          lang="en"
          dir="auto"
          className="block text-balance wrap-break-word"
        >
          {show(card.meaning)}
        </span>
      )}
      {card.translation && (
        <span dir="auto" className="block wrap-break-word">
          {show(card.translation)}
        </span>
      )}
    </span>
  )
}

function Examples({ card }: SideProps) {
  if (card.examples.length === 0) return null

  return (
    <ul className="mt-4 space-y-2 text-sm text-muted-foreground">
      {card.examples
        .slice(0, shownExamples)
        .map(({ text, translation }, index) => (
          <li key={index} className="wrap-break-word">
            <p lang="en" dir="auto" className="whitespace-pre-line italic">
              {text}
            </p>
            {translation && <p dir="auto">{translation}</p>}
          </li>
        ))}
    </ul>
  )
}
