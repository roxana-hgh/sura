import { useTranslation } from 'react-i18next'
import { Panel } from '@/components/common/Panel'
import { ShortDate } from '@/components/common/ShortDate'
import { useCaptures } from '@/features/captures/hooks/use-captures'
import { PanelLink } from './PanelLink'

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
      action={<PanelLink to="/inbox">{t('home.latest.open')}</PanelLink>}
    >
      <ul className="-mb-2 empty:hidden">
        {captures?.slice(0, shown).map(({ id, text, createdAt }) => (
          <li key={id} className="py-2">
            <p
              dir="auto"
              className="w-fit max-w-full truncate text-sm font-medium"
            >
              {text}
            </p>
            <ShortDate
              value={createdAt}
              className="block text-sm text-muted-foreground"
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
