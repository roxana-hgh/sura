import { useTranslation } from 'react-i18next'
import { PageHeader } from '@/components/common/PageHeader'
import { AppearanceSection } from '../components/AppearanceSection'
import { ProfileSection } from '../components/ProfileSection'

export function SettingsPage() {
  const { t } = useTranslation()

  return (
    <div className="@container">
      <PageHeader
        title={t('pages.settings.title')}
        description={t('pages.settings.description')}
      />
      <div className="mt-6 border-t pt-6">
        <ProfileSection />
      </div>
      <div className="mt-6 border-t pt-6">
        <AppearanceSection />
      </div>
    </div>
  )
}
