import { useTranslation } from 'react-i18next'
import { PageHeader } from '@/components/common/PageHeader'

export function KnowledgePage() {
  const { t } = useTranslation()

  return (
    <PageHeader
      title={t('pages.knowledge.title')}
      description={t('pages.knowledge.description')}
    />
  )
}
