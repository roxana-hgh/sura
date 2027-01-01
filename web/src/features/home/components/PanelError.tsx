import { useTranslation } from 'react-i18next'
import { Button } from '@/components/ui/button'

type Props = { text: string; onRetry: () => void }

/** Inside a Home panel, when its data could not be loaded */
export function PanelError({ text, onRetry }: Props) {
  const { t } = useTranslation()
  return (
    <div role="alert">
      <p className="mb-3 text-sm text-muted-foreground">{text}</p>
      <Button variant="secondary" onClick={onRetry}>
        {t('common.retry')}
      </Button>
    </div>
  )
}
