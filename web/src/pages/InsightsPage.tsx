import { useTranslation } from 'react-i18next'
import { PageHeader } from '@/components/common/PageHeader'

export function InsightsPage() {
  const { t } = useTranslation()

  return (
    <PageHeader
      title={t('pages.insights.title')}
      description={t('pages.insights.description')}
    />
  )
}
