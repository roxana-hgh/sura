import { useState, type ReactNode } from 'react'
import { Sparkles } from 'lucide-react'
import { useTranslation } from 'react-i18next'
import { Button } from '@/components/ui/button'
import {
  useGrammarActions,
  useTopics,
} from '@/features/grammar/hooks/use-grammar'
import {
  useIdentifiedTopic,
  useTopicSuggestion,
} from '@/features/grammar/hooks/use-sura-grammar'
import {
  emptyTopicValues,
  valuesFromTopic,
} from '@/features/grammar/schemas/topic.schema'
import { suggestionErrorKey } from '@/lib/suggestion-error'

type Props = {
  term: string
  /** The sentence around the words, which also becomes an example of a new topic */
  context: string | null
  onChosen: (topicId: string) => void
  /** To the user's own list */
  onChooseOther: () => void
}

/**
 * Sura names the grammar point of the selected words. The user links it to
 * their own topic about it, or saves a new topic that Sura filled in.
 */
export function SuraGrammar({ term, context, onChosen, onChooseOther }: Props) {
  const { t } = useTranslation()
  const identified = useIdentifiedTopic(term, context ?? undefined)
  const { data: topics, isError: topicsFailed, refetch } = useTopics()
  const [isWriting, setIsWriting] = useState(false)
  // A whole sentence, or a line of its own, has no sentence around it, so it is
  // the example itself. One word alone is none
  const example = context ?? (/\s/.test(term) ? term : null)

  const chooseOther = (
    <Button variant="ghost" onClick={onChooseOther}>
      {t('notes.grammarLink.chooseOther')}
    </Button>
  )

  if (identified.isError) {
    return (
      <Frame actions={chooseOther}>
        <p className="text-muted-foreground">{t(errorKey(identified.error))}</p>
      </Frame>
    )
  }
  // Without the list nobody knows if the user already has the topic
  if (identified.data && !topics && topicsFailed) {
    return (
      <Frame
        actions={
          <Button onClick={() => void refetch()}>{t('common.retry')}</Button>
        }
      >
        <p role="alert" className="text-muted-foreground">
          {t('grammar.loadFailed')}
        </p>
      </Frame>
    )
  }
  if (!identified.data || !topics) {
    return <Waiting text={t('notes.grammarLink.looking')} />
  }

  const { name, explanation, topicId } = identified.data
  if (!name) {
    return (
      <Frame actions={chooseOther}>
        <p className="text-muted-foreground">
          {t('notes.grammarLink.noPoint')}
        </p>
      </Frame>
    )
  }
  if (isWriting) {
    return (
      <NewTopic
        name={name}
        example={example}
        onSaved={onChosen}
        onDiscard={() => setIsWriting(false)}
      />
    )
  }

  // Deleted in the meantime: then it is a new topic again. One with the same
  // title can be newer than the answer, for example made from other words.
  const topic =
    topics.find(({ id }) => id === topicId) ??
    topics.find(
      ({ title }) => title.trim().toLowerCase() === name.toLowerCase(),
    )

  return (
    <Frame
      ready
      actions={
        <>
          {chooseOther}
          {topic ? (
            <Button onClick={() => onChosen(topic.id)}>
              {t('notes.grammarLink.link')}
            </Button>
          ) : (
            <Button onClick={() => setIsWriting(true)}>
              <Sparkles aria-hidden="true" />
              {t('notes.grammarLink.create')}
            </Button>
          )}
        </>
      }
    >
      <Point name={name} explanation={explanation} />
      <p className="border-t pt-2 text-muted-foreground">
        {topic ? (
          <>
            {t('notes.grammarLink.yours')}{' '}
            <span dir="auto" className="font-medium text-foreground">
              {topic.title}
            </span>
          </>
        ) : (
          t('notes.grammarLink.notYours')
        )}
      </p>
    </Frame>
  )
}

/** Sura fills in the new topic, and the user saves or discards it */
function NewTopic({
  name,
  example,
  onSaved,
  onDiscard,
}: {
  name: string
  /** The words of the user, exactly as they are in the note */
  example: string | null
  onSaved: (topicId: string) => void
  onDiscard: () => void
}) {
  const { t } = useTranslation()
  const suggestion = useTopicSuggestion(name)
  const { addTopic } = useGrammarActions()
  const [isSaving, setIsSaving] = useState(false)
  const [hasFailed, setHasFailed] = useState(false)

  async function save() {
    setIsSaving(true)
    setHasFailed(false)
    try {
      const data = suggestion.data
      // The user's own sentence first, exactly as it was written
      const own = example
        ? [{ text: example, wrong: null, translation: null, note: null }]
        : []
      const values = data
        ? valuesFromTopic({
            ...data,
            title: name,
            examples: [...own, ...data.examples],
          })
        : {
            ...emptyTopicValues,
            title: name,
            examples: own.map((row) => ({
              ...row,
              wrong: '',
              translation: '',
              note: '',
            })),
          }
      const id = await addTopic(values)
      if (id) onSaved(id)
    } catch {
      setHasFailed(true)
    } finally {
      setIsSaving(false)
    }
  }

  const saveFailed = hasFailed && (
    <p role="alert" className="text-destructive">
      {t('common.saveFailed')}
    </p>
  )
  const discard = (
    <Button variant="ghost" disabled={isSaving} onClick={onDiscard}>
      {t('notes.grammarLink.discard')}
    </Button>
  )

  if (suggestion.isError) {
    return (
      <Frame
        actions={
          <>
            {discard}
            <Button disabled={isSaving} onClick={() => void save()}>
              {t('notes.grammarLink.saveTitleOnly')}
            </Button>
          </>
        }
      >
        <p className="text-muted-foreground">{t(errorKey(suggestion.error))}</p>
        {saveFailed}
      </Frame>
    )
  }
  if (!suggestion.data) {
    return <Waiting text={t('notes.grammarLink.writing')} />
  }

  const { summary, patterns, usages } = suggestion.data

  return (
    <Frame
      ready
      actions={
        <>
          {discard}
          <Button disabled={isSaving} onClick={() => void save()}>
            {t('notes.grammarLink.save')}
          </Button>
        </>
      }
    >
      <Point name={name} explanation={summary} />
      {patterns.length > 0 && (
        <ul lang="en" className="space-y-0.5 border-t pt-2">
          {patterns.slice(0, 3).map(({ label, pattern }, index) => (
            <li key={index} className="text-muted-foreground">
              {label && <span className="text-foreground">{label}: </span>}
              {pattern}
            </li>
          ))}
        </ul>
      )}
      {usages.length > 0 && (
        <p className="text-xs text-muted-foreground">
          {t('notes.grammarLink.uses', { count: usages.length })}
        </p>
      )}
      {saveFailed}
    </Frame>
  )
}

function Point({
  name,
  explanation,
}: {
  name: string
  explanation: string | null
}) {
  return (
    <>
      <p lang="en" className="font-heading text-section font-bold">
        {name}
      </p>
      {explanation && <p lang="en">{explanation}</p>}
    </>
  )
}

/** The card: Sura's text, then its buttons, small like the item card */
function Frame({
  ready = false,
  actions,
  children,
}: {
  /** Shows that the text is from the AI */
  ready?: boolean
  actions: ReactNode
  children: ReactNode
}) {
  const { t } = useTranslation()
  return (
    <div className="flex min-w-0 flex-col">
      {ready && (
        <p className="flex items-center gap-1.5 px-3 pt-2.5 text-xs text-muted-foreground">
          <Sparkles
            aria-hidden="true"
            className="size-3.5 text-accent-foreground"
          />
          {t('knowledge.suggestion.readyShort')}
        </p>
      )}
      <div className="space-y-1.5 px-3 pt-2 pb-2.5">{children}</div>
      <div className="flex justify-end gap-1.5 border-t px-2 py-1.5 [&_button]:h-7 [&_button]:px-2.5 [&_button]:text-xs max-md:[&_button]:h-6 max-md:[&_button]:gap-1 max-md:[&_button]:px-2 max-md:[&_button]:text-[0.6875rem] max-md:[&_svg]:size-3!">
        {actions}
      </div>
    </div>
  )
}

function Waiting({ text }: { text: string }) {
  return (
    <div role="status" className="space-y-2 px-3 py-3">
      <p className="flex items-center gap-1.5 text-xs text-muted-foreground">
        <Sparkles
          aria-hidden="true"
          className="size-3.5 animate-pulse text-accent-foreground"
        />
        {text}
      </p>
      <div className="h-3 w-2/3 animate-pulse rounded-full bg-muted" />
      <div className="h-3 w-full animate-pulse rounded-full bg-muted" />
    </div>
  )
}

const errorKeys = {
  'fill.dailyLimitReached': 'notes.grammarLink.dailyLimitReached',
  'fill.limitReached': 'notes.grammarLink.limitReached',
  'fill.failed': 'notes.grammarLink.failed',
} as const

/** The same messages as for an item, in the words of this card */
function errorKey(error: unknown) {
  return errorKeys[suggestionErrorKey(error)]
}
