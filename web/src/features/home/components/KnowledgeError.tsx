import { useTranslation } from 'react-i18next'
import { Panel } from '@/components/common/Panel'
import { Button } from '@/components/ui/button'

type Props = { className?: string; onRetry: () => void }

/** In the place of all panels that show knowledge */
export function KnowledgeError({ className, onRetry }: Props) {
  const { t } = useTranslation()

  return (
    <Panel title={t('pages.knowledge.title')} className={className}>
      <p role="alert" className="mb-3 text-sm text-muted-foreground">
        {t('knowledge.loadFailed')}
      </p>
      <Button onClick={onRetry}>{t('common.retry')}</Button>
    </Panel>
  )
}
