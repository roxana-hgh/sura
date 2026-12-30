import { useState, type BaseSyntheticEvent } from 'react'
import { zodResolver } from '@hookform/resolvers/zod'
import { Controller, useForm } from 'react-hook-form'
import { useTranslation } from 'react-i18next'
import { FormField } from '@/components/common/FormField'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { useCurrentUser } from '@/features/auth/hooks/use-current-user'
import { authClient } from '@/features/auth/lib/auth-client'
import { cefrLevels, genders } from '@/lib/profile-options'
import {
  minBirthDate,
  profileSchema,
  today,
  type ProfileValues,
} from '../schemas/profile.schema'
import { OptionalSelect } from './OptionalSelect'

const inputClass = 'md:h-11'

// The browser reports a half-typed date as empty. Saving that would silently
// delete the date the user had before.
function hasUnfinishedDate(event?: BaseSyntheticEvent) {
  const form = event?.target as HTMLFormElement | undefined
  const input = form?.elements.namedItem('birthDate')
  return input instanceof HTMLInputElement && input.validity.badInput
}

export function ProfileForm() {
  const { t } = useTranslation()
  const user = useCurrentUser()
  const [saved, setSaved] = useState(false)
  const {
    register,
    control,
    handleSubmit,
    reset,
    setError,
    formState: { errors, isDirty, isSubmitting },
  } = useForm<ProfileValues>({
    resolver: zodResolver(profileSchema),
    defaultValues: {
      name: user.name,
      birthDate: user.birthDate ?? '',
      gender: user.gender ?? null,
      level: user.level ?? null,
    },
  })

  async function save(values: ProfileValues, event?: BaseSyntheticEvent) {
    setSaved(false)
    if (hasUnfinishedDate(event)) {
      setError('birthDate', { type: 'unfinished' }, { shouldFocus: true })
      return
    }
    try {
      // Also reloads the session, so the header and Home show the new name
      const { error } = await authClient.updateUser({
        ...values,
        birthDate: values.birthDate || null,
      })
      if (error) throw error
    } catch {
      setError('root', { type: 'failed' })
      return
    }
    reset(values)
    setSaved(true)
  }

  return (
    <form
      noValidate
      onSubmit={handleSubmit(save)}
      className="grid items-start gap-4 rounded-2xl bg-card p-4.5 @xl:grid-cols-2 @xl:gap-5"
    >
      <FormField
        label={t('settings.profile.name')}
        error={
          errors.name &&
          t(
            errors.name.type === 'too_big'
              ? 'settings.profile.nameTooLong'
              : 'settings.profile.nameRequired',
          )
        }
      >
        {(props) => (
          <Input
            dir="auto"
            autoComplete="name"
            className={inputClass}
            {...props}
            {...register('name')}
          />
        )}
      </FormField>
      <FormField label={t('settings.profile.email')}>
        {(props) => (
          <Input
            type="email"
            dir="ltr"
            readOnly
            value={user.email}
            className="bg-muted text-muted-foreground md:h-11 dark:bg-muted"
            {...props}
          />
        )}
      </FormField>
      <FormField
        label={t('settings.profile.birthDate')}
        error={errors.birthDate && t('settings.profile.birthDateInvalid')}
      >
        {(props) => (
          <Input
            type="date"
            autoComplete="bday"
            min={minBirthDate}
            max={today()}
            className={inputClass}
            {...props}
            {...register('birthDate')}
          />
        )}
      </FormField>
      <FormField label={t('settings.profile.gender')}>
        {(props) => (
          <Controller
            control={control}
            name="gender"
            render={({ field }) => (
              <OptionalSelect
                {...props}
                value={field.value}
                onChange={field.onChange}
                options={genders.map((value) => ({
                  value,
                  label: t(`genders.${value}`),
                }))}
              />
            )}
          />
        )}
      </FormField>
      <FormField label={t('settings.profile.level')}>
        {(props) => (
          <Controller
            control={control}
            name="level"
            render={({ field }) => (
              <OptionalSelect
                {...props}
                value={field.value}
                onChange={field.onChange}
                options={cefrLevels.map((value) => ({
                  value,
                  label: `${value} ${t(`levels.${value}`)}`,
                }))}
              />
            )}
          />
        )}
      </FormField>
      <div className="flex flex-wrap items-center gap-3 @xl:col-span-2">
        <Button type="submit" size="lg" disabled={isSubmitting}>
          {isSubmitting ? t('common.saving') : t('common.save')}
        </Button>
        {/* Always in the page, so screen readers announce a new message */}
        <p role="status" className="text-sm text-muted-foreground empty:hidden">
          {saved && !isDirty && t('common.saved')}
        </p>
        <p role="alert" className="text-sm text-destructive empty:hidden">
          {errors.root && t('common.saveFailed')}
        </p>
      </div>
    </form>
  )
}
