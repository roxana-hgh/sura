import { useTranslation } from 'react-i18next'
import { Link } from 'react-router'
import { Panel } from '@/components/common/Panel'
import { ShortDate } from '@/components/common/ShortDate'
import { useNotes } from '@/features/notes/hooks/use-notes'
import { PanelError } from './PanelError'
import { PanelLink } from './PanelLink'
import { PanelSkeleton } from './PanelSkeleton'

const shown = 4

type Props = { className?: string }

/** The notes the user worked on last, to go on with them */
export function RecentNotes({ className }: Props) {
  const { t } = useTranslation()
  const { data: notes, isError, refetch } = useNotes()

  return (
    <Panel
      title={t('home.notes.title')}
      className={className}
      action={<PanelLink to="/notes">{t('home.notes.open')}</PanelLink>}
    >
      <ul className="-mx-2.5 -mb-2 empty:hidden">
        {notes?.slice(0, shown).map(({ id, title, preview, updatedAt }) => (
          <li key={id}>
            <Link
              to={`/notes/${id}`}
              className="block rounded-xl px-2.5 py-2 transition-colors outline-none hover:bg-muted focus-visible:ring-2 focus-visible:ring-ring active:bg-secondary"
            >
              {/* A note without a title is known by its first words */}
              <span
                dir="auto"
                className="block w-fit max-w-full truncate text-sm font-medium"
              >
                {title || preview || (
                  <span className="text-muted-foreground">
                    {t('notes.untitled')}
                  </span>
                )}
              </span>
              <ShortDate
                value={updatedAt}
                className="block text-sm text-muted-foreground"
              />
            </Link>
          </li>
        ))}
      </ul>
      {!notes &&
        (isError ? (
          <PanelError
            text={t('notes.loadFailed')}
            onRetry={() => void refetch()}
          />
        ) : (
          <PanelSkeleton rows={shown} />
        ))}
      {notes?.length === 0 && (
        <p className="text-sm text-muted-foreground">{t('home.notes.empty')}</p>
      )}
    </Panel>
  )
}
