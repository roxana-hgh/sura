import { useRef } from 'react'
import { Plus, Trash2 } from 'lucide-react'
import {
  useFieldArray,
  useWatch,
  type Control,
  type FieldErrors,
  type UseFormRegister,
} from 'react-hook-form'
import { useTranslation } from 'react-i18next'
import { ConfirmDialog } from '@/components/common/ConfirmDialog'
import { FormField } from '@/components/common/FormField'
import { Button } from '@/components/ui/button'
import { FieldDescription, FieldLegend, FieldSet } from '@/components/ui/field'
import { Input } from '@/components/ui/input'
import { Textarea } from '@/components/ui/textarea'
import {
  emptyExample,
  hasContent,
  maxUsages,
  type TopicValues,
} from '../schemas/topic.schema'
import { ExampleFields } from './ExampleFields'

type FormProps = {
  control: Control<TopicValues>
  register: UseFormRegister<TopicValues>
  errors: FieldErrors<TopicValues>
}

/** The uses of a topic, each with its own examples */
export function UsageFields({ control, register, errors }: FormProps) {
  const { t } = useTranslation()
  const { fields, append, remove } = useFieldArray({ control, name: 'usages' })
  const addButton = useRef<HTMLButtonElement>(null)

  return (
    <FieldSet className="min-w-0 gap-0" aria-describedby="usages-hint">
      <FieldLegend
        variant="label"
        className="mb-1 px-3.5 md:px-4 md:data-[variant=label]:text-xs"
      >
        {t('grammar.usages')}
      </FieldLegend>
      <FieldDescription id="usages-hint" className="px-3.5 text-xs md:px-4">
        {t('grammar.usage.hint')}
      </FieldDescription>
      <ol className="mt-2 space-y-3 empty:hidden">
        {fields.map((field, index) => (
          <li key={field.id}>
            <UsageField
              index={index}
              control={control}
              register={register}
              errors={errors}
              onRemove={() => {
                remove(index)
                // The button that had the focus is gone. The question before
                // deleting has to close first
                setTimeout(() => addButton.current?.focus())
              }}
            />
          </li>
        ))}
      </ol>
      <Button
        ref={addButton}
        variant="ghost"
        className="mt-1.5 self-start text-xs text-muted-foreground md:h-8"
        // Stays in the page, so it can take the focus
        disabled={fields.length >= maxUsages}
        onClick={() =>
          append(
            { title: '', description: '', examples: [emptyExample] },
            { focusName: `usages.${fields.length}.title` },
          )
        }
      >
        <Plus aria-hidden="true" />
        {t('grammar.usage.add')}
      </Button>
    </FieldSet>
  )
}

function UsageField({
  index,
  control,
  register,
  errors,
  onRemove,
}: FormProps & { index: number; onRemove: () => void }) {
  const { t } = useTranslation()
  const number = index + 1
  const problems = errors.usages?.[index]
  const examples = useWatch({ control, name: `usages.${index}.examples` })
  // Undefined for a moment while this use is being removed
  const exampleCount = examples?.filter(hasContent).length ?? 0

  const removeButton = {
    variant: 'ghost',
    size: 'icon-lg',
    title: t('grammar.usage.remove', { number }),
    'aria-label': t('grammar.usage.remove', { number }),
    className: '-me-1.5 text-muted-foreground hover:text-destructive',
    children: <Trash2 aria-hidden="true" />,
  } as const

  return (
    <fieldset className="min-w-0 rounded-2xl border p-3 md:p-4">
      <legend className="sr-only">
        {t('grammar.usage.number', { number })}
      </legend>
      <div className="flex items-center justify-between gap-2">
        <p
          aria-hidden="true"
          className="px-3.5 text-xs font-semibold text-muted-foreground md:px-4"
        >
          {t('grammar.usage.number', { number })}
        </p>
        {/* Its examples are deleted too, so that is worth a question */}
        {exampleCount > 0 ? (
          <ConfirmDialog
            trigger={<Button {...removeButton} />}
            title={t('grammar.usage.removeTitle')}
            description={t('grammar.usage.removeDescription', {
              count: exampleCount,
            })}
            confirmLabel={t('grammar.usage.removeConfirm')}
            onConfirm={async () => onRemove()}
          />
        ) : (
          <Button {...removeButton} onClick={onRemove} />
        )}
      </div>
      <div className="mt-1 flex flex-col gap-4">
        <FormField
          label={t('grammar.usage.title')}
          error={
            problems?.title &&
            t(
              problems.title.type === 'too_big'
                ? 'grammar.form.tooLong'
                : 'grammar.usage.titleRequired',
            )
          }
        >
          {(props) => (
            <Input
              dir="auto"
              autoComplete="off"
              placeholder={t('grammar.usage.titlePlaceholder')}
              className="font-medium md:h-9"
              {...props}
              {...register(`usages.${index}.title`)}
            />
          )}
        </FormField>
        <FormField
          label={t('grammar.usage.description')}
          error={problems?.description && t('grammar.form.tooLong')}
        >
          {(props) => (
            <Textarea
              dir="auto"
              rows={1}
              className="min-h-10 resize-none md:min-h-9 md:py-2"
              {...props}
              {...register(`usages.${index}.description`)}
            />
          )}
        </FormField>
        <ExampleFields
          name={`usages.${index}.examples`}
          legend={t('grammar.examples')}
          control={control}
          register={register}
          errors={problems?.examples}
        />
      </div>
    </fieldset>
  )
}
