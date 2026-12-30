import { useId, useRef, useState } from 'react'
import { Languages, MessageSquareText, Plus, X } from 'lucide-react'
import {
  useFieldArray,
  type Control,
  type FieldErrors,
  type UseFormRegister,
} from 'react-hook-form'
import { useTranslation } from 'react-i18next'
import { Button } from '@/components/ui/button'
import { FieldError, FieldLegend, FieldSet } from '@/components/ui/field'
import { Textarea } from '@/components/ui/textarea'
import {
  emptyExample,
  maxExamples,
  type TopicValues,
} from '../schemas/topic.schema'

/** The examples of the topic itself, or those of one use */
type ListName = 'examples' | `usages.${number}.examples`

type Props = {
  name: ListName
  legend: string
  control: Control<TopicValues>
  register: UseFormRegister<TopicValues>
  errors: FieldErrors<TopicValues>['examples']
}

/** A list of examples. Completely empty ones are not saved. */
export function ExampleFields({
  name,
  legend,
  control,
  register,
  errors,
}: Props) {
  const { t } = useTranslation()
  const { fields, append, remove } = useFieldArray({ control, name })
  const addButton = useRef<HTMLButtonElement>(null)

  return (
    <FieldSet className="min-w-0 gap-0">
      <FieldLegend
        variant="label"
        className="mb-1.5 px-3.5 md:px-4 md:data-[variant=label]:text-xs"
      >
        {legend}
      </FieldLegend>
      <ol className="space-y-3 empty:hidden">
        {fields.map((field, index) => (
          <li key={field.id}>
            <ExampleField
              name={`${name}.${index}`}
              number={index + 1}
              defaultValue={field}
              register={register}
              errors={errors?.[index]}
              onRemove={() => {
                remove(index)
                // The button that had the focus is gone
                addButton.current?.focus()
              }}
            />
          </li>
        ))}
      </ol>
      <Button
        ref={addButton}
        variant="ghost"
        className="mt-1 self-start text-xs text-muted-foreground md:h-8"
        // Stays in the page, so it can take the focus
        disabled={fields.length >= maxExamples}
        onClick={() =>
          append(emptyExample, { focusName: `${name}.${fields.length}.text` })
        }
      >
        <Plus aria-hidden="true" />
        {t('grammar.example.add')}
      </Button>
    </FieldSet>
  )
}

const details = ['wrong', 'translation', 'note'] as const

// A filled field has no placeholder anymore, so the icon says what it is
const detailIcons = {
  wrong: <X className="size-4 text-destructive" />,
  translation: <Languages className="size-4" />,
  note: <MessageSquareText className="size-4" />,
}

function ExampleField({
  name,
  number,
  defaultValue,
  register,
  errors,
  onRemove,
}: {
  name: `${ListName}.${number}`
  number: number
  defaultValue: TopicValues['examples'][number]
  register: UseFormRegister<TopicValues>
  errors: FieldErrors<TopicValues['examples'][number]> | undefined
  onRemove: () => void
}) {
  const { t } = useTranslation()
  const errorId = useId()
  // Closed until they are needed, so an example starts as one simple field
  const [open, setOpen] = useState(() =>
    details.filter((detail) => defaultValue[detail] !== ''),
  )

  function errorProps(field: 'text' | (typeof details)[number]) {
    return errors?.[field]
      ? { 'aria-invalid': true, 'aria-describedby': errorId }
      : {}
  }

  return (
    <div className="space-y-1.5">
      <div className="relative">
        <Textarea
          dir="auto"
          rows={1}
          aria-label={t('grammar.example.text', { number })}
          placeholder={t('grammar.example.textPlaceholder')}
          className="min-h-10 resize-none pe-10 md:min-h-9 md:py-2 md:pe-10"
          {...errorProps('text')}
          {...register(`${name}.text`)}
        />
        <Button
          variant="ghost"
          size="icon-sm"
          title={t('grammar.example.remove', { number })}
          aria-label={t('grammar.example.remove', { number })}
          className="absolute end-1.5 top-1.5 text-muted-foreground md:top-1"
          onClick={onRemove}
        >
          <X aria-hidden="true" />
        </Button>
      </div>
      {details.map(
        (detail) =>
          open.includes(detail) && (
            <div key={detail} className="flex items-start gap-2 ps-3.5 md:ps-4">
              <span
                aria-hidden="true"
                title={t(`grammar.example.${detail}Placeholder`)}
                className="flex h-10 shrink-0 items-center text-muted-foreground md:h-9"
              >
                {detailIcons[detail]}
              </span>
              <Textarea
                dir="auto"
                rows={1}
                // Just opened with its button
                autoFocus={defaultValue[detail] === ''}
                aria-label={t(`grammar.example.${detail}`, { number })}
                placeholder={t(`grammar.example.${detail}Placeholder`)}
                className="min-h-10 resize-none md:min-h-9 md:py-2"
                {...errorProps(detail)}
                {...register(`${name}.${detail}`)}
              />
            </div>
          ),
      )}
      {errors && (
        <FieldError id={errorId} className="px-3.5 text-xs md:px-4">
          {/* Only the text can have a problem other than its length */}
          {errors.text && errors.text.type !== 'too_big'
            ? t('grammar.example.textRequired')
            : t('grammar.form.tooLong')}
        </FieldError>
      )}
      {open.length < details.length && (
        <div className="flex flex-wrap gap-1 px-1 md:px-1.5">
          {details
            .filter((detail) => !open.includes(detail))
            .map((detail) => (
              <Button
                key={detail}
                variant="ghost"
                size="sm"
                className="text-xs font-normal text-muted-foreground max-md:h-8"
                aria-label={t(`grammar.example.${detail}AddTo`, { number })}
                onClick={() => setOpen([...open, detail])}
              >
                {t(`grammar.example.${detail}Add`)}
              </Button>
            ))}
        </div>
      )}
    </div>
  )
}
