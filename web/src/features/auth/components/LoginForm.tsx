import { useState } from 'react'
import { zodResolver } from '@hookform/resolvers/zod'
import { useForm } from 'react-hook-form'
import { useTranslation } from 'react-i18next'
import { Button } from '@/components/ui/button'
import { authClient } from '../lib/auth-client'
import { loginSchema, type LoginValues } from '../schemas/login.schema'
import { AuthField } from './AuthField'

export function LoginForm() {
  const { t } = useTranslation()
  const { refetch: refetchSession } = authClient.useSession()
  const [failure, setFailure] = useState<'credentials' | 'unknown'>()
  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm<LoginValues>({
    resolver: zodResolver(loginSchema),
    defaultValues: { email: '', password: '' },
  })

  async function onSubmit(values: LoginValues) {
    setFailure(undefined)
    try {
      const { error } = await authClient.signIn.email(values)
      if (error) {
        setFailure(error.status === 401 ? 'credentials' : 'unknown')
        return
      }
    } catch {
      // The request never reached the API
      setFailure('unknown')
      return
    }
    // With the new session, GuestOnly leaves this page
    await refetchSession()
  }

  return (
    <form
      noValidate
      onSubmit={handleSubmit(onSubmit)}
      className="flex flex-col gap-4"
    >
      <AuthField
        label={t('auth.email')}
        type="email"
        autoComplete="email"
        dir="ltr"
        error={errors.email && t('auth.errors.email')}
        {...register('email')}
      />
      <AuthField
        label={t('auth.password')}
        type="password"
        autoComplete="current-password"
        dir="ltr"
        error={errors.password && t('auth.errors.passwordRequired')}
        {...register('password')}
      />
      {/* Always in the page, so screen readers announce a new message */}
      <p role="alert" className="text-sm text-destructive empty:hidden">
        {failure && t(`auth.errors.${failure}`)}
      </p>
      <Button type="submit" size="lg" isLoading={isSubmitting}>
        {isSubmitting ? t('auth.login.submitting') : t('auth.login.submit')}
      </Button>
    </form>
  )
}
