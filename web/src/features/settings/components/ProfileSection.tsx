import { useTranslation } from 'react-i18next'
import { ProfileForm } from './ProfileForm'

export function ProfileSection() {
  const { t } = useTranslation()

  return (
    <section
      aria-labelledby="profile-title"
      className="grid gap-3.5 @3xl:grid-cols-[15rem_1fr] @3xl:gap-8"
    >
      <div>
        <h2
          id="profile-title"
          className="font-heading text-section font-semibold tracking-tight"
        >
          {t('settings.profile.title')}
        </h2>
        <p className="mt-1 text-sm text-pretty text-muted-foreground">
          {t('settings.profile.description')}
        </p>
      </div>
      <ProfileForm />
    </section>
  )
}
