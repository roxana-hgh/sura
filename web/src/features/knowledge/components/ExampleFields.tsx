import { useRef, useState } from 'react'
import { Plus, X } from 'lucide-react'
import {
  useFieldArray,
  type Control,
  type FieldErrors,
  type UseFormRegister,
} from 'react-hook-form'
import { useTranslation } from 'react-i18next'
import { Button } from '@/components/ui/button'
import { FieldError, FieldLegend, FieldSet } from '@/components/ui/field'
import { Input } from '@/components/ui/input'
import { Textarea } from '@/components/ui/textarea'
import {
  emptyExample,
  maxExamples,
  type ItemValues,
} from '../schemas/item.schema'

type FormProps = {
  register: UseFormRegister<ItemValues>
  errors: FieldErrors<ItemValues>
}

/** The list of examples in the item form. Empty ones are not saved. */
export function ExampleFields({
  control,
  register,
  errors,
}: FormProps & { control: Control<ItemValues> }) {
  const { t } = useTranslation()
  const { fields, append, remove } = useFieldArray({
    control,
    name: 'examples',
  })
  const addButton = useRef<HTMLButtonElement>(null)

  return (
    <FieldSet className="min-w-0 gap-0">
      <FieldLegend
        variant="label"
        className="mb-1.5 px-3.5 md:px-4 md:data-[variant=label]:text-xs"
      >
        {t('knowledge.item.examples')}
      </FieldLegend>
      <ol className="space-y-3 empty:hidden">
        {fields.map((field, index) => (
          <li key={field.id}>
            <ExampleField
              index={index}
              defaultValue={field}
              register={register}
              errors={errors}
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
        onClick={() => append(emptyExample)}
      >
        <Plus aria-hidden="true" />
        {t('knowledge.example.add')}
      </Button>
    </FieldSet>
  )
}

function ExampleField({
  index,
  defaultValue,
  register,
  errors,
  onRemove,
}: FormProps & {
  index: number
  defaultValue: ItemValues['examples'][number]
  onRemove: () => void
}) {
  const { t } = useTranslation()
  // Closed until they are needed, so an example starts as one simple field
  const [hasTranslation, setHasTranslation] = useState(
    defaultValue.translation !== '',
  )
  const [hasNote, setHasNote] = useState(defaultValue.note !== '')
  const problems = errors.examples?.[index]
  const errorId = `example-${index}-error`
  const number = index + 1

  function errorMessage() {
    if (!problems) return null
    // Only the text can have a problem other than its length
    return problems.text && problems.text.type !== 'too_big'
      ? t('knowledge.example.textRequired')
      : t('knowledge.item.tooLong')
  }

  function errorProps(name: 'text' | 'translation' | 'note') {
    return problems?.[name]
      ? { 'aria-invalid': true, 'aria-describedby': errorId }
      : {}
  }

  return (
    <div className="space-y-1.5">
      <div className="relative">
        <Textarea
          dir="auto"
          rows={1}
          aria-label={t('knowledge.example.text', { number })}
          placeholder={t('knowledge.example.textPlaceholder')}
          className="min-h-10 resize-none pe-10 md:min-h-9 md:py-2 md:pe-10"
          {...errorProps('text')}
          {...register(`examples.${index}.text`)}
        />
        <Button
          variant="ghost"
          size="icon-sm"
          title={t('knowledge.example.remove', { number })}
          aria-label={t('knowledge.example.remove', { number })}
          className="absolute end-1.5 top-1.5 text-muted-foreground md:top-1"
          onClick={onRemove}
        >
          <X aria-hidden="true" />
        </Button>
      </div>
      {hasTranslation && (
        <Input
          dir="auto"
          autoComplete="off"
          autoFocus={defaultValue.translation === ''}
          aria-label={t('knowledge.example.translation', { number })}
          placeholder={t('knowledge.example.translationPlaceholder')}
          className="md:h-9"
          {...errorProps('translation')}
          {...register(`examples.${index}.translation`)}
        />
      )}
      {hasNote && (
        <Textarea
          dir="auto"
          rows={1}
          autoFocus={defaultValue.note === ''}
          aria-label={t('knowledge.example.note', { number })}
          placeholder={t('knowledge.example.notePlaceholder')}
          className="min-h-10 resize-none md:min-h-9 md:py-2"
          {...errorProps('note')}
          {...register(`examples.${index}.note`)}
        />
      )}
      {problems && (
        <FieldError id={errorId} className="px-3.5 text-xs md:px-4">
          {errorMessage()}
        </FieldError>
      )}
      {(!hasTranslation || !hasNote) && (
        <div className="flex gap-1 px-1 md:px-1.5">
          {!hasTranslation && (
            <Button
              variant="ghost"
              size="sm"
              className="text-xs font-normal text-muted-foreground max-md:h-8"
              aria-label={t('knowledge.example.addTranslationTo', { number })}
              onClick={() => setHasTranslation(true)}
            >
              {t('knowledge.example.addTranslation')}
            </Button>
          )}
          {!hasNote && (
            <Button
              variant="ghost"
              size="sm"
              className="text-xs font-normal text-muted-foreground max-md:h-8"
              aria-label={t('knowledge.example.addNoteTo', { number })}
              onClick={() => setHasNote(true)}
            >
              {t('knowledge.example.addNote')}
            </Button>
          )}
        </div>
      )}
    </div>
  )
}
