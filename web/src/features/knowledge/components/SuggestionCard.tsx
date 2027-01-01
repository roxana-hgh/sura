import { lazy, Suspense, useState } from 'react'
import { Pencil, Sparkles } from 'lucide-react'
import { useTranslation } from 'react-i18next'
import { SheetFallback } from '@/components/common/SheetFallback'
import { WaitingLines } from '@/components/common/SuraWaiting'
import { Button } from '@/components/ui/button'
import { Spinner } from '@/components/ui/spinner'
import { useKnowledge, useKnowledgeActions } from '../hooks/use-knowledge'
import { useSuggestion } from '../hooks/use-suggestion'
import type { KnowledgeCategory } from '../lib/knowledge'
import type { Suggestion } from '../lib/knowledge-api'
import { suggestionErrorKey } from '@/lib/suggestion-error'
import {
  emptyItemValues,
  valuesFromItem,
  type ItemValues,
} from '../schemas/item.schema'
import { CategoryTags } from '@/components/common/CategoryTags'
import { cn } from '@/lib/utils'

// Loaded when it is needed: the form brings the rich text editor with it
const NewItemSheet = lazy(() =>
  import('./NewItemSheet').then((module) => ({ default: module.NewItemSheet })),
)

type Props = {
  term: string
  /** The sentence where the term was found, so the meaning fits it */
  context?: string
  /** How to save the item. By default it is only added to My Knowledge. */
  onCreate?: (values: ItemValues) => Promise<void>
  onDiscard: () => void
  onSaved: () => void
  /**
   * Smaller, for a popover in a note: the meaning and one example. Edit shows
   * everything that is saved.
   */
  compact?: boolean
}

/** Sura prepares an item. The user saves, edits or discards it. */
export function SuggestionCard({
  term,
  context,
  onCreate,
  onDiscard,
  onSaved,
  compact = false,
}: Props) {
  const { t } = useTranslation()
  const suggestion = useSuggestion(term, context)
  const knowledge = useKnowledge()
  const { addItem } = useKnowledgeActions()
  const [saving, setSaving] = useState<'saving' | 'failed' | null>(null)
  // Null until the form is opened for the first time
  const [isEditing, setIsEditing] = useState<boolean | null>(null)

  const categories = knowledge.categories ?? []
  const isReady = Boolean(suggestion.data && knowledge.categories)
  const isError = suggestion.isError || (!isReady && knowledge.isError)
  const isWaiting = !isReady && (!isError || suggestion.isFetching)
  const iconClass = cn(
    'shrink-0 text-accent-foreground',
    compact ? 'size-3.5' : 'size-4',
  )

  // Without an answer the form still opens, with only the term
  const values: ItemValues = suggestion.data
    ? valuesFromItem({
        ...suggestion.data,
        term,
        explanation: null,
        // One can be deleted since the answer came
        categoryIds: suggestion.data.categoryIds.filter((id) =>
          categories.some((category) => category.id === id),
        ),
      })
    : { ...emptyItemValues, term }

  async function add(newValues: ItemValues) {
    await (onCreate ?? addItem)(newValues)
    onSaved()
  }

  async function save() {
    setSaving('saving')
    try {
      await add(values)
    } catch {
      setSaving('failed')
    }
  }

  function retry() {
    if (suggestion.isError) void suggestion.refetch()
    knowledge.retry()
  }

  function errorMessage() {
    if (saving === 'failed') return t('common.saveFailed')
    if (!isError || suggestion.isFetching) return null
    return suggestion.isError
      ? t(suggestionErrorKey(suggestion.error))
      : t('knowledge.loadFailed')
  }

  return (
    <section
      aria-label={t('knowledge.suggestion.label')}
      className={cn(
        'flex animate-in flex-col rounded-2xl bg-card shadow-float ring-1 ring-primary/25 duration-200 fade-in-0 motion-reduce:animate-none dark:ring-primary/60',
        compact
          ? 'max-h-[min(20rem,45svh)]'
          : 'mb-1 max-h-[min(28rem,55svh)] slide-in-from-bottom-2',
      )}
    >
      {/* Stays in the page, so screen readers announce the change */}
      <p
        role="status"
        className={cn(
          'flex shrink-0 items-center gap-2 text-muted-foreground',
          compact ? 'px-3 pt-2.5 pb-1 text-xs' : 'px-4 pt-3.5 pb-2 text-sm',
        )}
      >
        {isWaiting ? (
          <Spinner className={iconClass} />
        ) : (
          <Sparkles aria-hidden="true" className={iconClass} />
        )}
        {isReady
          ? t(
              compact
                ? 'knowledge.suggestion.readyShort'
                : 'knowledge.suggestion.ready',
            )
          : isWaiting && `${t('fill.pending')} ${t('fill.wait')}`}
      </p>
      <div
        className={cn(
          'scrollbar-slim min-h-0 overflow-y-auto text-sm',
          compact ? 'space-y-2 px-3 pb-2.5' : 'space-y-3 px-4 pb-3',
        )}
      >
        <h2
          lang="en"
          dir="auto"
          className="font-heading text-section font-bold wrap-break-word"
        >
          {term}
        </h2>
        {isWaiting && <WaitingLines className="py-1" />}
        {isReady && suggestion.data && (
          <SuggestionDetails
            suggestion={suggestion.data}
            categories={categories.filter(({ id }) =>
              values.categoryIds.includes(id),
            )}
            compact={compact}
          />
        )}
        <p role="alert" className="text-destructive empty:hidden">
          {errorMessage()}
        </p>
      </div>
      <div
        className={cn(
          'flex shrink-0 items-center justify-end border-t',
          compact ? 'gap-1.5 px-2 py-1.5' : 'gap-2 px-3 py-2.5',
          // Small buttons, also on phones
          compact &&
            '[&_button]:h-7 [&_button]:px-2.5 [&_button]:text-xs max-md:[&_button]:h-6 max-md:[&_button]:gap-1 max-md:[&_button]:px-2 max-md:[&_button]:text-[0.6875rem] max-md:[&_svg]:size-3!',
        )}
      >
        <Button
          variant="ghost"
          className="me-auto text-muted-foreground md:h-8"
          disabled={saving === 'saving'}
          onClick={onDiscard}
        >
          {t('knowledge.suggestion.discard')}
        </Button>
        {(isReady || isError) && (
          <Button
            variant="outline"
            className="md:h-8"
            disabled={saving === 'saving' || !knowledge.categories}
            onClick={() => setIsEditing(true)}
          >
            <Pencil aria-hidden="true" data-icon="inline-start" />
            {t(isReady ? 'common.edit' : 'knowledge.suggestion.writeYourself')}
          </Button>
        )}
        {isError ? (
          <Button
            className="md:h-8"
            isLoading={suggestion.isFetching}
            onClick={retry}
          >
            {t('common.retry')}
          </Button>
        ) : (
          <Button
            className="md:h-8"
            disabled={!isReady}
            isLoading={saving === 'saving'}
            onClick={() => void save()}
          >
            {t(
              saving === 'saving'
                ? 'common.saving'
                : 'knowledge.suggestion.save',
            )}
          </Button>
        )}
      </div>
      {isEditing !== null && (
        <Suspense fallback={<SheetFallback />}>
          <NewItemSheet
            categories={categories}
            defaultValues={values}
            open={isEditing}
            // Closing without saving goes back to the card
            onOpenChange={setIsEditing}
            onCreate={add}
          />
        </Suspense>
      )}
    </section>
  )
}

/**
 * Everything that is going to be saved, so nothing comes as a surprise.
 * Compact: the meaning and one example, and how many more there are.
 */
function SuggestionDetails({
  suggestion,
  categories,
  compact,
}: {
  suggestion: Suggestion
  categories: KnowledgeCategory[]
  compact: boolean
}) {
  const { t } = useTranslation()

  if (compact) {
    const [example, ...others] = suggestion.examples
    return (
      <>
        <CategoryTags categories={categories} />
        {suggestion.meaning && (
          <p lang="en" dir="auto">
            {suggestion.meaning}
          </p>
        )}
        {suggestion.translation && <p dir="auto">{suggestion.translation}</p>}
        {example && (
          <div className="space-y-0.5 border-t pt-2 text-muted-foreground">
            <p lang="en" dir="auto" className="italic">
              {example.text}
            </p>
            {example.translation && <p dir="auto">{example.translation}</p>}
            {others.length > 0 && (
              <p className="pt-1 text-xs">
                {t('knowledge.suggestion.moreExamples', {
                  count: others.length,
                })}
              </p>
            )}
          </div>
        )}
      </>
    )
  }

  const facts = [
    suggestion.type && t(`knowledge.types.${suggestion.type}`),
    suggestion.partOfSpeech &&
      t(`knowledge.partsOfSpeech.${suggestion.partOfSpeech}`),
    suggestion.level,
    suggestion.pronunciation,
  ].filter(Boolean)

  return (
    <>
      {facts.length > 0 && (
        <p className="text-xs text-muted-foreground">{facts.join(' · ')}</p>
      )}
      <CategoryTags categories={categories} />
      {suggestion.meaning && (
        <p lang="en" dir="auto">
          {suggestion.meaning}
        </p>
      )}
      {suggestion.translation && <p dir="auto">{suggestion.translation}</p>}
      <ul
        aria-label={t('knowledge.item.examples')}
        className="space-y-2 border-t pt-3 text-muted-foreground empty:hidden"
      >
        {suggestion.examples.map(({ text, translation }) => (
          <li key={text} className="space-y-0.5">
            <p lang="en" dir="auto" className="italic">
              {text}
            </p>
            {translation && <p dir="auto">{translation}</p>}
          </li>
        ))}
      </ul>
    </>
  )
}
