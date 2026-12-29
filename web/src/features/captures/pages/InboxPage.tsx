import { useTranslation } from 'react-i18next'
import { PageHeader } from '@/components/common/PageHeader'

export function InboxPage() {
  const { t } = useTranslation()

  return (
    <PageHeader
      title={t('pages.inbox.title')}
      description={t('pages.inbox.description')}
    />
  )
}
