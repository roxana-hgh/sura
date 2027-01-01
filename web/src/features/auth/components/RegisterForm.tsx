import { useState } from 'react'
import { zodResolver } from '@hookform/resolvers/zod'
import { useForm } from 'react-hook-form'
import { useTranslation } from 'react-i18next'
import { Button } from '@/components/ui/button'
import { authClient } from '../lib/auth-client'
import { registerSchema, type RegisterValues } from '../schemas/register.schema'
import { AuthField } from './AuthField'

export function RegisterForm() {
  const { t } = useTranslation()
  const { refetch: refetchSession } = authClient.useSession()
  const [failed, setFailed] = useState(false)
  const {
    register,
    handleSubmit,
    setError,
    formState: { errors, isSubmitting },
  } = useForm<RegisterValues>({
    resolver: zodResolver(registerSchema),
    defaultValues: { name: '', email: '', password: '' },
  })

  async function onSubmit(values: RegisterValues) {
    setFailed(false)
    try {
      const { error } = await authClient.signUp.email(values)
      if (error?.code?.startsWith('USER_ALREADY_EXISTS')) {
        setError('email', { type: 'taken' }, { shouldFocus: true })
        return
      }
      if (error) {
        setFailed(true)
        return
      }
    } catch {
      // The request never reached the API
      setFailed(true)
      return
    }
    // Signing up also signs in. With the new session, GuestOnly leaves this page
    await refetchSession()
  }

  return (
    <form
      noValidate
      onSubmit={handleSubmit(onSubmit)}
      className="flex flex-col gap-4"
    >
      <AuthField
        label={t('auth.name')}
        autoComplete="name"
        autoCapitalize="words"
        error={errors.name && t('auth.errors.name')}
        {...register('name')}
      />
      <AuthField
        label={t('auth.email')}
        type="email"
        autoComplete="email"
        dir="ltr"
        error={
          errors.email &&
          t(
            errors.email.type === 'taken'
              ? 'auth.errors.emailTaken'
              : 'auth.errors.email',
          )
        }
        {...register('email')}
      />
      <AuthField
        label={t('auth.password')}
        type="password"
        autoComplete="new-password"
        dir="ltr"
        hint={t('auth.register.passwordHint')}
        error={errors.password && t('auth.errors.passwordLength')}
        {...register('password')}
      />
      {/* Always in the page, so screen readers announce a new message */}
      <p role="alert" className="text-sm text-destructive empty:hidden">
        {failed && t('auth.errors.registerFailed')}
      </p>
      <Button type="submit" size="lg" isLoading={isSubmitting}>
        {isSubmitting
          ? t('auth.register.submitting')
          : t('auth.register.submit')}
      </Button>
    </form>
  )
}
