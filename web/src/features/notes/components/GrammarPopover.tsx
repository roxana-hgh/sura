import { useState } from 'react'
import { posToDOMRect, type Editor } from '@tiptap/react'
import { Plus } from 'lucide-react'
import { useTranslation } from 'react-i18next'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Spinner } from '@/components/ui/spinner'
import { Popover, PopoverContent } from '@/components/ui/popover'
import {
  useGrammarActions,
  useTopics,
} from '@/features/grammar/hooks/use-grammar'
import { matchesSearch } from '@/features/grammar/lib/grammar'
import { emptyTopicValues } from '@/features/grammar/schemas/topic.schema'
import { useIsMobile } from '@/hooks/use-mobile'
import { cn } from '@/lib/utils'
import { SuraGrammar } from './SuraGrammar'
import type { SuraRequest } from './SuraPopover'

// The longest title a topic can have
const maxTitle = 200

type Props = {
  editor: Editor
  request: SuraRequest | null
  /** A topic was chosen or made for these words */
  onLinked: (topicId: string, request: SuraRequest) => void
  onClose: () => void
}

/**
 * A small popover at the selected words of a note. First Sura names their
 * grammar point and finds the user's topic about it. The user's own list is
 * one click away, also when Sura cannot answer.
 */
export function GrammarPopover({ editor, request, onLinked, onClose }: Props) {
  const isMobile = useIsMobile()

  return (
    <Popover
      open={request !== null}
      onOpenChange={(open) => {
        if (!open) onClose()
      }}
    >
      {request && (
        <PopoverContent
          anchor={{
            getBoundingClientRect: () =>
              posToDOMRect(editor.view, request.from, request.to),
          }}
          side="bottom"
          align="start"
          sideOffset={8}
          collisionPadding={{
            top: 64,
            bottom: isMobile ? 64 : 12,
            left: 12,
            right: 12,
          }}
          className="w-[min(18rem,calc(100vw-1.5rem))] gap-0 rounded-2xl p-0"
        >
          <GrammarCard
            // Other words start with Sura again
            key={`${request.from}-${request.term}`}
            request={request}
            onChosen={(topicId) => onLinked(topicId, request)}
          />
        </PopoverContent>
      )}
    </Popover>
  )
}

function GrammarCard({
  request,
  onChosen,
}: {
  request: SuraRequest
  onChosen: (topicId: string) => void
}) {
  const [isChoosing, setIsChoosing] = useState(false)
  return isChoosing ? (
    <TopicChooser term={request.term} onChosen={onChosen} />
  ) : (
    <SuraGrammar
      term={request.term}
      context={request.context}
      onChosen={onChosen}
      onChooseOther={() => setIsChoosing(true)}
    />
  )
}

function TopicChooser({
  term,
  onChosen,
}: {
  term: string
  onChosen: (topicId: string) => void
}) {
  const { t } = useTranslation()
  const { data, isError, refetch } = useTopics()
  const { addTopic } = useGrammarActions()
  const [query, setQuery] = useState('')
  const [isCreating, setIsCreating] = useState(false)
  const [hasFailed, setHasFailed] = useState(false)
  const topics = data ?? []
  const found = topics.filter((topic) => matchesSearch(topic, query))
  const title = term.slice(0, maxTitle)
  const hasNone = data?.length === 0

  async function createTopic() {
    setIsCreating(true)
    setHasFailed(false)
    try {
      const id = await addTopic({ ...emptyTopicValues, title })
      if (id) onChosen(id)
    } catch {
      setHasFailed(true)
    } finally {
      setIsCreating(false)
    }
  }

  return (
    <div className="flex min-w-0 flex-col">
      <p className="px-3 pt-2.5 pb-1.5 text-xs text-muted-foreground">
        {t('notes.grammarLink.title')}
      </p>
      <div className={cn('px-2', topics.length === 0 && 'hidden')}>
        <Input
          type="search"
          dir="auto"
          autoComplete="off"
          aria-label={t('grammar.search')}
          placeholder={t('grammar.search')}
          value={query}
          onChange={(event) => setQuery(event.target.value)}
          className="h-8 text-xs max-md:h-7"
        />
      </div>
      <ul className="scrollbar-slim mt-1 max-h-[min(13rem,35svh)] overflow-y-auto px-1">
        {found.map((topic) => (
          <li key={topic.id}>
            <button
              type="button"
              onClick={() => onChosen(topic.id)}
              className="flex w-full min-w-0 flex-col rounded-xl px-2 py-1.5 text-start outline-none hover:bg-muted focus-visible:bg-muted"
            >
              <span
                dir="auto"
                className="truncate text-xs font-medium text-foreground"
              >
                {topic.title}
              </span>
              {topic.summary && (
                <span
                  dir="auto"
                  className="truncate text-[0.6875rem] text-muted-foreground"
                >
                  {topic.summary}
                </span>
              )}
            </button>
          </li>
        ))}
      </ul>
      <p
        role="status"
        className="px-3 py-2 text-xs text-muted-foreground empty:hidden"
      >
        {data &&
          found.length === 0 &&
          (hasNone ? t('notes.grammarLink.empty') : t('search.empty'))}
      </p>
      {!data && !isError && (
        <p
          role="status"
          className="flex items-center gap-1.5 px-3 pb-2.5 text-xs text-muted-foreground"
        >
          <Spinner className="size-3.5" />
          {t('common.loading')}
        </p>
      )}
      {!data && isError && (
        <div role="alert" className="px-3 pb-2.5 text-xs text-muted-foreground">
          <p className="mb-2">{t('grammar.loadFailed')}</p>
          <Button variant="secondary" size="xs" onClick={() => void refetch()}>
            {t('common.retry')}
          </Button>
        </div>
      )}
      {hasFailed && (
        <p role="alert" className="px-3 pb-2 text-xs text-destructive">
          {t('common.saveFailed')}
        </p>
      )}
      <div className="border-t p-1">
        <Button
          variant="ghost"
          size="xs"
          isLoading={isCreating}
          onClick={() => void createTopic()}
          className="w-full justify-start gap-1 text-xs text-accent-foreground max-md:h-6 max-md:text-[0.6875rem]"
        >
          <Plus aria-hidden="true" className="size-3.5 max-md:size-3" />
          <span className="truncate">
            {t('notes.grammarLink.new', { title })}
          </span>
        </Button>
      </div>
    </div>
  )
}
