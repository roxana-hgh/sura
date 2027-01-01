import { lazy, Suspense, useState } from 'react'
import { Pencil, Sparkles, Trash2 } from 'lucide-react'
import { useTranslation } from 'react-i18next'
import { ConfirmDialog } from '@/components/common/ConfirmDialog'
import { SheetFallback } from '@/components/common/SheetFallback'
import { ShortDate } from '@/components/common/ShortDate'
import { Button } from '@/components/ui/button'
import { SuggestionCard } from '@/features/knowledge/components/SuggestionCard'
import type { KnowledgeCategory } from '@/features/knowledge/lib/knowledge'
import {
  emptyItemValues,
  type ItemValues,
} from '@/features/knowledge/schemas/item.schema'
import { cn } from '@/lib/utils'
import type { Capture } from '../lib/captures-api'
import { maxTermLength, toTerm } from '../lib/to-term'

// Loaded when it is needed: the form brings the rich text editor with it
const NewItemSheet = lazy(() =>
  import('@/features/knowledge/components/NewItemSheet').then((module) => ({
    default: module.NewItemSheet,
  })),
)

// Small, but with a larger touch area on phones
const actionClass =
  'relative text-xs max-md:after:absolute max-md:after:-inset-y-2 max-md:after:inset-x-0'

/** Scrolls to the element when it opens and when it grows with the answer */
function keepInView(element: HTMLElement | null) {
  if (!element) return
  const observer = new ResizeObserver(() =>
    element.scrollIntoView({ block: 'nearest' }),
  )
  observer.observe(element)
  return () => observer.disconnect()
}

type Props = {
  capture: Capture
  categories: KnowledgeCategory[]
  /** Sura prepares an item for this one */
  isSuggesting: boolean
  onSuggest: (open: boolean) => void
  /** Saves an item, and the capture leaves the Inbox */
  onSort: (values: ItemValues) => Promise<void>
  onSorted: () => void
  onDelete: () => Promise<void>
}

/** One text in the Inbox. The user makes an item from it, or deletes it. */
export function CaptureCard({
  capture,
  categories,
  isSuggesting,
  onSuggest,
  onSort,
  onSorted,
  onDelete,
}: Props) {
  const { t } = useTranslation()
  // Null until the form is opened for the first time
  const [isWriting, setIsWriting] = useState<boolean | null>(null)
  const term = toTerm(capture.text)
  const isTooLong = term.length > maxTermLength

  return (
    <>
      <article className="rounded-2xl border bg-card p-4.5">
        <p
          dir="auto"
          className="scrollbar-slim max-h-60 overflow-y-auto text-sm wrap-break-word whitespace-pre-wrap"
        >
          {capture.text.trim()}
        </p>
        <div className="mt-2.5 flex items-center gap-1">
          <ShortDate
            value={capture.createdAt}
            className="me-auto text-xs text-muted-foreground"
          />
          <Button
            variant="secondary"
            size="sm"
            className={actionClass}
            title={t('inbox.withSura')}
            aria-label={t('inbox.withSura')}
            disabled={isSuggesting || isTooLong}
            onClick={() => onSuggest(true)}
          >
            <Sparkles
              aria-hidden="true"
              data-icon="inline-start"
              className="text-accent-foreground"
            />
            {t('capture.modes.sura.label')}
          </Button>
          <Button
            variant="ghost"
            size="sm"
            className={cn(actionClass, 'text-muted-foreground')}
            onClick={() => setIsWriting(true)}
          >
            <Pencil aria-hidden="true" data-icon="inline-start" />
            {t('inbox.addMyself')}
          </Button>
          <ConfirmDialog
            title={t('inbox.deleteTitle')}
            description={t('inbox.deleteDescription')}
            confirmLabel={t('common.delete')}
            onConfirm={onDelete}
            trigger={
              <Button
                variant="ghost"
                size="icon-sm"
                title={t('common.delete')}
                aria-label={t('common.delete')}
                className={cn(
                  actionClass,
                  '-me-1.5 text-muted-foreground [&_svg]:size-3.5!',
                )}
              >
                <Trash2 aria-hidden="true" />
              </Button>
            }
          />
        </div>
        {isTooLong && (
          <p className="mt-2 text-xs text-muted-foreground">
            {t('inbox.tooLong', { max: maxTermLength })}
          </p>
        )}
      </article>
      {isSuggesting && (
        // The margins keep it clear of the header and the Quick Capture bar
        <div ref={keepInView} className="mt-2 scroll-mt-18 scroll-mb-40">
          <SuggestionCard
            term={term}
            onCreate={onSort}
            onDiscard={() => onSuggest(false)}
            onSaved={onSorted}
          />
        </div>
      )}
      {isWriting !== null && (
        <Suspense fallback={<SheetFallback />}>
          <NewItemSheet
            categories={categories}
            defaultValues={{ ...emptyItemValues, term }}
            open={isWriting}
            onOpenChange={setIsWriting}
            onCreate={async (values) => {
              await onSort(values)
              onSorted()
            }}
          />
        </Suspense>
      )}
    </>
  )
}
