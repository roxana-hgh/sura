import { useTranslation } from 'react-i18next'
import { PageHeader } from '@/components/common/PageHeader'

export function ReviewPage() {
  const { t } = useTranslation()

  return (
    <PageHeader
      title={t('pages.review.title')}
      description={t('pages.review.description')}
    />
  )
}
