import { Plus } from 'lucide-react'
import { useTranslation } from 'react-i18next'
import { Link } from 'react-router'
import { Panel } from '@/components/common/Panel'
import { Button } from '@/components/ui/button'
import { LevelBadge } from '@/features/grammar/components/LevelBadge'
import { useTopics } from '@/features/grammar/hooks/use-grammar'
import { PanelLink } from './PanelLink'

const shown = 4

type Props = { className?: string }

/** The newest grammar topics */
export function RecentGrammar({ className }: Props) {
  const { t } = useTranslation()
  const { data: topics, isError } = useTopics()

  function message() {
    if (topics) return topics.length === 0 ? t('home.grammar.empty') : null
    return isError ? t('grammar.loadFailed') : t('common.loading')
  }

  return (
    <Panel
      title={t('home.grammar.title')}
      className={className}
      action={<PanelLink to="/grammar">{t('home.grammar.open')}</PanelLink>}
    >
      <ul className="-mx-2.5 -mb-2 empty:hidden">
        {topics?.slice(0, shown).map(({ id, title, summary, level }) => (
          <li key={id}>
            <Link
              to={`/grammar/${id}`}
              className="flex items-center justify-between gap-3 rounded-xl px-2.5 py-2 text-sm transition-colors outline-none hover:bg-muted focus-visible:ring-2 focus-visible:ring-ring active:bg-secondary"
            >
              <span className="min-w-0">
                <span
                  dir="auto"
                  className="block w-fit max-w-full truncate font-medium"
                >
                  {title}
                </span>
                {summary && (
                  <span
                    dir="auto"
                    className="block w-fit max-w-full truncate text-muted-foreground"
                  >
                    {summary}
                  </span>
                )}
              </span>
              {level && <LevelBadge level={level} />}
            </Link>
          </li>
        ))}
      </ul>
      <p role="status" className="text-sm text-muted-foreground empty:hidden">
        {message()}
      </p>
      {topics?.length === 0 && (
        <Button
          variant="outline"
          className="mt-3"
          nativeButton={false}
          render={<Link to="/grammar/new" />}
        >
          <Plus aria-hidden="true" />
          {t('grammar.add')}
        </Button>
      )}
    </Panel>
  )
}
