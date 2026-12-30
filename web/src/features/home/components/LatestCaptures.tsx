import { useTranslation } from 'react-i18next'
import { Link } from 'react-router'
import { Panel } from '@/components/common/Panel'
import { ShortDate } from '@/components/common/ShortDate'
import { buttonVariants } from '@/components/ui/button'
import { useCaptures } from '@/features/captures/hooks/use-captures'

const shown = 4

type Props = { className?: string }

export function LatestCaptures({ className }: Props) {
  const { t } = useTranslation()
  const { data: captures, isError } = useCaptures()

  function message() {
    if (captures) return captures.length === 0 ? t('inbox.empty') : null
    return isError ? t('inbox.loadFailed') : t('common.loading')
  }

  return (
    <Panel
      title={t('home.latest.title')}
      className={className}
      action={
        <Link
          to="/inbox"
          className={buttonVariants({
            variant: 'ghost',
            className: '-my-2 -me-4 text-muted-foreground',
          })}
        >
          {t('home.latest.open')}
        </Link>
      }
    >
      <ul className="divide-y empty:hidden">
        {captures?.slice(0, shown).map(({ id, text, createdAt }) => (
          <li
            key={id}
            className="flex items-center justify-between gap-4 py-2.25 last:pb-0"
          >
            <p dir="auto" className="min-w-0 truncate text-sm">
              {text}
            </p>
            <ShortDate
              value={createdAt}
              className="shrink-0 text-xs text-muted-foreground"
            />
          </li>
        ))}
      </ul>
      <p role="status" className="text-sm text-muted-foreground empty:hidden">
        {message()}
      </p>
    </Panel>
  )
}
