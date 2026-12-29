import { useTranslation } from 'react-i18next'
import { AuthHeader } from '../components/AuthHeader'
import { AuthSwitch } from '../components/AuthSwitch'
import { LoginForm } from '../components/LoginForm'

export function LoginPage() {
  const { t } = useTranslation()

  return (
    <>
      <AuthHeader
        title={t('auth.login.title')}
        description={t('auth.login.description')}
      />
      <LoginForm />
      <AuthSwitch
        text={t('auth.login.noAccount')}
        label={t('auth.login.signUp')}
        to="/register"
      />
    </>
  )
}
