import { useState } from 'react'
import { useTranslation } from 'react-i18next'
import { Button } from '@/components/ui/button'
import { focusOnMount } from '../lib/focus-on-mount'
import type { ReviewCard } from '../lib/review-session'

type Props = {
  card: ReviewCard
  /** It was forgotten earlier in this session */
  isRepeat: boolean
  onAnswer: (isRemembered: boolean) => void
}

const shownExamples = 2

/** First only the term. The rest comes after the user tried to remember it. */
export function ReviewCardView({ card, isRepeat, onAnswer }: Props) {
  const { t } = useTranslation()
  const [isShown, setIsShown] = useState(false)
  const examples = card.examples.slice(0, shownExamples)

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
          lang="en"
          dir="auto"
          className="max-w-full font-heading text-2xl font-semibold tracking-tight text-balance wrap-break-word outline-none"
        >
          {card.term}
        </h2>
        {card.pronunciation && (
          <p dir="ltr" className="mt-1 text-sm text-muted-foreground">
            {card.pronunciation}
          </p>
        )}
        {isShown ? (
          <div
            ref={focusOnMount}
            tabIndex={-1}
            className="mt-5 w-full max-w-md animate-in space-y-2 border-t pt-5 text-sm duration-300 ease-fluid outline-none fade-in-0"
          >
            {card.meaning && (
              <p lang="en" dir="auto" className="text-base wrap-break-word">
                {card.meaning}
              </p>
            )}
            {card.translation && (
              <p dir="auto" className="text-base wrap-break-word">
                {card.translation}
              </p>
            )}
            {examples.length > 0 && (
              <ul className="space-y-2 pt-2 text-muted-foreground">
                {examples.map(({ text, translation }, index) => (
                  <li key={index} className="wrap-break-word">
                    <p
                      lang="en"
                      dir="auto"
                      className="whitespace-pre-line italic"
                    >
                      {text}
                    </p>
                    {translation && <p dir="auto">{translation}</p>}
                  </li>
                ))}
              </ul>
            )}
          </div>
        ) : (
          <p className="mt-5 text-sm text-muted-foreground">
            {t('review.question')}
          </p>
        )}
      </div>
      {isShown ? (
        <div className="mx-auto grid w-full max-w-md grid-cols-2 gap-2">
          <Button size="lg" variant="secondary" onClick={() => onAnswer(false)}>
            {t('review.forgot')}
          </Button>
          <Button size="lg" onClick={() => onAnswer(true)}>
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
