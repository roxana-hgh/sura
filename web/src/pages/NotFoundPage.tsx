import { useTranslation } from 'react-i18next'
import { PageHeader } from '@/components/common/PageHeader'

export function NotFoundPage() {
  const { t } = useTranslation()

  return (
    <PageHeader
      title={t('pages.notFound.title')}
      description={t('pages.notFound.description')}
    />
  )
}
