import { SpellCheck } from 'lucide-react'
import { useTranslation } from 'react-i18next'
import { Link } from 'react-router'
import { useTopics } from '@/features/grammar/hooks/use-grammar'
import { matchesSearch } from '@/features/grammar/lib/grammar'
import { LinkPicker, linkChipClass } from './LinkPicker'

type Props = { topicIds: string[]; onChange: (topicIds: string[]) => void }

/** The grammar topics of a note. A click on one opens its page. */
export function NoteTopics({ topicIds, onChange }: Props) {
  const { t } = useTranslation()
  const { data: topics, isError, refetch } = useTopics()
  // Without the topics that were deleted in the meantime
  const linked = (topics ?? []).filter(({ id }) => topicIds.includes(id))

  return (
    <>
      {linked.map(({ id, title }) => (
        <Link key={id} to={`/grammar/${id}`} className={linkChipClass}>
          <SpellCheck aria-hidden="true" />
          <span dir="auto" className="truncate">
            {title}
          </span>
        </Link>
      ))}
      <LinkPicker
        label={t('notes.topics.link')}
        title={t('notes.topics.title')}
        searchLabel={t('grammar.search')}
        emptyText={t('grammar.empty')}
        records={topics}
        problem={
          isError
            ? { text: t('grammar.loadFailed'), onRetry: () => void refetch() }
            : undefined
        }
        matches={matchesSearch}
        describe={({ title, summary }) => [title, summary]}
        chosen={linked.map(({ id }) => id)}
        onChange={onChange}
      />
    </>
  )
}
