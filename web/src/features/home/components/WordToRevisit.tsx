import { useId, useState } from 'react'
import { useTranslation } from 'react-i18next'
import { Panel } from '@/components/common/Panel'
import { Button } from '@/components/ui/button'
import { useKnowledge } from '@/features/knowledge/hooks/use-knowledge'
import type { KnowledgeItem } from '@/features/knowledge/lib/knowledge'
import { cn } from '@/lib/utils'
import { wordOfTheDay } from '../lib/word-of-the-day'
import { KnowledgeStatus } from './KnowledgeStatus'

type Props = { className?: string }

/** One saved item a day. The user first tries to remember what it means. */
export function WordToRevisit({ className }: Props) {
  const { t } = useTranslation()
  const { items, isError, retry } = useKnowledge()

  function content() {
    if (!items) {
      return <KnowledgeStatus rows={2} isError={isError} onRetry={retry} />
    }
    // Without a meaning there is nothing to remember
    const item = wordOfTheDay(
      items.filter(({ meaning, translation }) => meaning || translation),
    )
    if (!item) {
      return (
        <p className="text-sm text-muted-foreground">
          {t('home.revisit.empty')}
        </p>
      )
    }
    // The key hides the meaning again when the word changes
    return <HiddenMeaning key={item.id} item={item} />
  }

  return (
    <Panel
      title={t('home.revisit.title')}
      className={cn('flex flex-col', className)}
    >
      {content()}
    </Panel>
  )
}

function HiddenMeaning({ item }: { item: KnowledgeItem }) {
  const { t } = useTranslation()
  const [isShown, setIsShown] = useState(false)
  const meaningId = useId()

  return (
    <div className="flex flex-1 flex-col items-start">
      <h3
        lang="en"
        dir="auto"
        className="line-clamp-3 max-w-full pt-1 font-heading text-2xl font-semibold tracking-tight text-balance wrap-break-word"
      >
        {item.term}
      </h3>
      {/* Keeps room for a short meaning, so the button hardly moves */}
      <div
        id={meaningId}
        aria-live="polite"
        className="mt-1.5 mb-3 min-h-15 w-full text-sm text-muted-foreground"
      >
        {isShown ? (
          <div className="animate-in space-y-1 duration-300 ease-fluid fade-in-0 motion-safe:slide-in-from-bottom-1">
            {item.meaning && (
              <p lang="en" dir="auto" className="line-clamp-4 text-foreground">
                {item.meaning}
              </p>
            )}
            {item.translation && (
              <p dir="auto" className="line-clamp-2 w-fit max-w-full">
                {item.translation}
              </p>
            )}
          </div>
        ) : (
          <p>{t('home.revisit.question')}</p>
        )}
      </div>
      <Button
        variant="secondary"
        aria-expanded={isShown}
        aria-controls={meaningId}
        onClick={() => setIsShown(!isShown)}
        className="mt-auto"
      >
        {t(isShown ? 'home.revisit.hide' : 'home.revisit.show')}
      </Button>
    </div>
  )
}
