import { useEffect, useRef, useState } from 'react'
import { zodResolver } from '@hookform/resolvers/zod'
import { Controller, useForm } from 'react-hook-form'
import { useTranslation } from 'react-i18next'
import { useBlocker } from 'react-router'
import { FillWithSura } from '@/components/common/FillWithSura'
import { FormField } from '@/components/common/FormField'
import { LeaveDialog } from '@/components/common/LeaveDialog'
import { OptionalSelect } from '@/components/common/OptionalSelect'
import { RichTextEditor } from '@/components/common/RichText'
import { Button } from '@/components/ui/button'
import { FieldGroup } from '@/components/ui/field'
import { Input } from '@/components/ui/input'
import { errorCode } from '@/lib/api'
import { cefrLevels } from '@/lib/profile-options'
import { useFillWithSura } from '../hooks/use-fill-with-sura'
import type { GrammarCategory } from '../lib/grammar'
import { topicSchema, type TopicValues } from '../schemas/topic.schema'
import { ExampleFields } from './ExampleFields'
import { PatternFields } from './PatternFields'
import { UsageFields } from './UsageFields'

type Props = {
  title: string
  categories: GrammarCategory[]
  defaultValues: TopicValues
  submitLabel: string
  /** Returns the id. When it rejects, the form stays open and shows an error */
  onSubmit: (values: TopicValues) => Promise<string>
  /** Opens the next page */
  onSaved: (id: string) => void
  onCancel: () => void
}

/** The page of a new topic, and the one for editing a topic */
export function TopicForm({
  title,
  categories,
  defaultValues,
  submitLabel,
  onSubmit,
  onSaved,
  onCancel,
}: Props) {
  const { t } = useTranslation()
  const form = useForm<TopicValues>({
    resolver: zodResolver(topicSchema),
    defaultValues,
  })
  const {
    register,
    control,
    handleSubmit,
    setError,
    setValue,
    formState: { errors, isSubmitting, isDirty },
  } = form
  const fillRequest = useFillWithSura(form)
  // The editor reads its text only when it opens, so a new key shows a new text
  const [editorKey, setEditorKey] = useState(0)
  const isSaved = useRef(false)

  // A category can disappear while the form is open, for example when it is
  // deleted in another tab
  const existing = (id: string | null) =>
    categories.some((category) => category.id === id) ? id : null

  const blocker = useBlocker(
    ({ currentLocation, nextLocation }) =>
      isDirty &&
      !isSaved.current &&
      currentLocation.pathname !== nextLocation.pathname,
  )

  // The same question from the browser, before a reload or closing the tab
  useEffect(() => {
    if (!isDirty) return
    const warn = (event: BeforeUnloadEvent) => event.preventDefault()
    window.addEventListener('beforeunload', warn)
    return () => window.removeEventListener('beforeunload', warn)
  }, [isDirty])

  async function fill() {
    const isValid = await form.trigger('title', { shouldFocus: true })
    if (!isValid) return
    fillRequest.mutate(form.getValues('title').trim(), {
      onSuccess: (filled) => {
        if (filled.includes('explanation')) setEditorKey((key) => key + 1)
      },
    })
  }

  async function save(values: TopicValues) {
    try {
      const id = await onSubmit({
        ...values,
        categoryId: existing(values.categoryId),
      })
      isSaved.current = true
      onSaved(id)
    } catch (error) {
      if (errorCode(error) === 'UNKNOWN_CATEGORY') {
        setValue('categoryId', null)
        setError('root', { type: 'category' })
      } else {
        setError('root', { type: 'failed' })
      }
    }
  }

  return (
    <div className="mx-auto max-w-3xl">
      <h1 className="mb-3 font-heading text-2xl font-bold tracking-tight md:mb-5">
        {title}
      </h1>
      <form
        noValidate
        onSubmit={(event) => void handleSubmit(save)(event)}
        className="rounded-2xl border bg-card"
      >
        <FieldGroup className="p-4 [&_:is(input,textarea,button)]:scroll-mb-20 **:data-[slot=field-label]:text-xs md:p-6">
          <FormField
            label={t('grammar.form.title')}
            error={
              errors.title &&
              t(
                errors.title.type === 'too_big'
                  ? 'grammar.form.tooLong'
                  : 'grammar.form.titleRequired',
              )
            }
          >
            {(props) => (
              <Input
                autoFocus
                dir="auto"
                autoComplete="off"
                placeholder={t('grammar.form.titlePlaceholder')}
                className="font-semibold md:h-9"
                // The answer must belong to the title that is in the field
                readOnly={fillRequest.isPending}
                {...props}
                {...register('title')}
              />
            )}
          </FormField>
          <FillWithSura
            request={fillRequest}
            filled={Boolean(fillRequest.data?.length)}
            onClick={() => void fill()}
          />
          <FormField
            label={t('grammar.form.summary')}
            error={errors.summary && t('grammar.form.tooLong')}
          >
            {(props) => (
              <Input
                dir="auto"
                autoComplete="off"
                placeholder={t('grammar.form.summaryPlaceholder')}
                className="md:h-9"
                {...props}
                {...register('summary')}
              />
            )}
          </FormField>
          <div className="grid items-start gap-5 @sm/field-group:grid-cols-2 @sm/field-group:gap-x-3">
            <FormField label={t('grammar.filter')}>
              {(props) => (
                <Controller
                  control={control}
                  name="categoryId"
                  render={({ field }) => (
                    <OptionalSelect
                      className="md:h-9"
                      {...props}
                      emptyLabel={t('grammar.uncategorized')}
                      value={existing(field.value)}
                      onChange={field.onChange}
                      options={categories.map(({ id, name }) => ({
                        value: id,
                        label: name,
                      }))}
                    />
                  )}
                />
              )}
            </FormField>
            <FormField label={t('grammar.level')}>
              {(props) => (
                <Controller
                  control={control}
                  name="level"
                  render={({ field }) => (
                    <OptionalSelect
                      className="md:h-9"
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
          </div>
          <PatternFields
            control={control}
            register={register}
            errors={errors}
          />
          <FormField
            label={t('grammar.explanation')}
            error={errors.explanation && t('grammar.form.tooLong')}
          >
            {(props) => (
              <Controller
                control={control}
                name="explanation"
                render={({ field }) => (
                  <RichTextEditor
                    key={editorKey}
                    {...props}
                    ref={field.ref}
                    label={t('grammar.explanation')}
                    defaultValue={field.value}
                    onChange={field.onChange}
                    onBlur={field.onBlur}
                  />
                )}
              />
            )}
          </FormField>
          <UsageFields control={control} register={register} errors={errors} />
          <ExampleFields
            name="examples"
            legend={t('grammar.form.examples')}
            control={control}
            register={register}
            errors={errors.examples}
          />
        </FieldGroup>
        {/* The form can be long, so saving stays in reach */}
        <div className="sticky bottom-0 z-10 rounded-b-2xl border-t bg-card px-4 py-3 md:px-6">
          <p
            role="alert"
            className="mb-3 text-sm text-destructive empty:hidden"
          >
            {errors.root &&
              t(
                errors.root.type === 'category'
                  ? 'grammar.form.categoryGone'
                  : 'common.saveFailed',
              )}
          </p>
          <div className="flex justify-end gap-2">
            <Button variant="ghost" onClick={onCancel}>
              {t('common.cancel')}
            </Button>
            <Button type="submit" isLoading={isSubmitting}>
              {isSubmitting ? t('common.saving') : submitLabel}
            </Button>
          </div>
        </div>
      </form>

      {blocker.state === 'blocked' && (
        <LeaveDialog
          description={t('grammar.form.leaveDescription')}
          onStay={blocker.reset}
          onLeave={blocker.proceed}
        />
      )}
    </div>
  )
}
