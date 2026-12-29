import { useTranslation } from 'react-i18next'
import { PageHeader } from '@/components/common/PageHeader'

export function CompanionPage() {
  const { t } = useTranslation()

  return (
    <PageHeader
      title={t('pages.companion.title')}
      description={t('pages.companion.description')}
    />
  )
}
