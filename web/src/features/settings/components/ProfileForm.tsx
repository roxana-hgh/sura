import { useState } from 'react'
import { zodResolver } from '@hookform/resolvers/zod'
import { Controller, useForm } from 'react-hook-form'
import { useTranslation } from 'react-i18next'
import { DateInput } from '@/components/common/DateInput'
import { FormField } from '@/components/common/FormField'
import { OptionalSelect } from '@/components/common/OptionalSelect'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { useCurrentUser } from '@/features/auth/hooks/use-current-user'
import { authClient } from '@/features/auth/lib/auth-client'
import { cefrLevels, genders } from '@/lib/profile-options'
import {
  birthDateProblem,
  profileSchema,
  type ProfileValues,
} from '../schemas/profile.schema'

const inputClass = 'md:h-11'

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
    trigger,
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

  async function save(values: ProfileValues) {
    setSaved(false)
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
      <Controller
        control={control}
        name="birthDate"
        render={({ field, fieldState }) => {
          const problem = fieldState.error && birthDateProblem(field.value)
          return (
            <FormField
              label={t('settings.profile.birthDate')}
              error={
                problem
                  ? t(`settings.profile.birthDateErrors.${problem}`)
                  : undefined
              }
            >
              {(props) => (
                <DateInput
                  {...props}
                  ref={field.ref}
                  label={t('settings.profile.birthDate')}
                  autoComplete="bday"
                  className={inputClass}
                  value={field.value}
                  onChange={(value) => {
                    field.onChange(value)
                    // Not while the date is still being typed
                    if (
                      fieldState.error ||
                      birthDateProblem(value) !== 'incomplete'
                    ) {
                      void trigger('birthDate')
                    }
                  }}
                  onBlur={() => {
                    field.onBlur()
                    void trigger('birthDate')
                  }}
                />
              )}
            </FormField>
          )
        }}
      />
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
        <Button type="submit" size="lg" isLoading={isSubmitting}>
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
