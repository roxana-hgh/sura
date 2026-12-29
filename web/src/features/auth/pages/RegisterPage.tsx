import { useTranslation } from 'react-i18next'
import { AuthHeader } from '../components/AuthHeader'
import { AuthSwitch } from '../components/AuthSwitch'
import { RegisterForm } from '../components/RegisterForm'

export function RegisterPage() {
  const { t } = useTranslation()

  return (
    <>
      <AuthHeader
        title={t('auth.register.title')}
        description={t('auth.register.description')}
      />
      <RegisterForm />
      <AuthSwitch
        text={t('auth.register.haveAccount')}
        label={t('auth.register.logIn')}
        to="/login"
      />
    </>
  )
}
