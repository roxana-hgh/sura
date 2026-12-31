import { useTranslation } from 'react-i18next'
import { Panel } from '@/components/common/Panel'
import { ItemList } from '@/features/knowledge/components/ItemList'
import { useKnowledge } from '@/features/knowledge/hooks/use-knowledge'
import { KnowledgeSkeleton } from './KnowledgeSkeleton'
import { PanelLink } from './PanelLink'

const shown = 5

type Props = { className?: string }

export function RecentItems({ className }: Props) {
  const { t } = useTranslation()
  const { items, categories } = useKnowledge()

  function content() {
    if (!items || !categories) {
      return <KnowledgeSkeleton rows={5} />
    }
    if (items.length === 0) {
      return (
        <p className="text-sm text-muted-foreground">
          {t('home.recent.empty')}
        </p>
      )
    }
    // The API sends the newest first
    return <ItemList items={items.slice(0, shown)} categories={categories} />
  }

  return (
    <Panel
      title={t('home.recent.title')}
      className={className}
      action={<PanelLink to="/knowledge">{t('home.recent.open')}</PanelLink>}
    >
      {content()}
    </Panel>
  )
}
