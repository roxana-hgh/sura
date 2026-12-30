import { useRef } from 'react'
import { Plus, X } from 'lucide-react'
import {
  useFieldArray,
  useWatch,
  type Control,
  type FieldErrors,
  type UseFormRegister,
} from 'react-hook-form'
import { useTranslation } from 'react-i18next'
import { Button } from '@/components/ui/button'
import {
  FieldDescription,
  FieldError,
  FieldLegend,
  FieldSet,
} from '@/components/ui/field'
import { Input } from '@/components/ui/input'
import {
  emptyPattern,
  maxPatterns,
  type TopicValues,
} from '../schemas/topic.schema'

type Props = {
  control: Control<TopicValues>
  register: UseFormRegister<TopicValues>
  errors: FieldErrors<TopicValues>
}

/** The structure of a topic: rows of a name and a pattern */
export function PatternFields({ control, register, errors }: Props) {
  const { t } = useTranslation()
  const { fields, append, remove, replace } = useFieldArray({
    control,
    name: 'patterns',
  })
  const values = useWatch({ control, name: 'patterns' })
  const isEmpty = values.every(({ label, pattern }) => !label && !pattern)
  const addButton = useRef<HTMLButtonElement>(null)

  /** The three rows most tenses need, with only the patterns left to write */
  function addSentenceTypes() {
    replace([])
    append(
      (['affirmative', 'negative', 'question'] as const).map((name) => ({
        label: t(`grammar.pattern.${name}`),
        pattern: '',
      })),
      { focusName: 'patterns.0.pattern' },
    )
  }

  return (
    <FieldSet className="min-w-0 gap-0" aria-describedby="patterns-hint">
      <FieldLegend
        variant="label"
        className="mb-1 px-3.5 md:px-4 md:data-[variant=label]:text-xs"
      >
        {t('grammar.patterns')}
      </FieldLegend>
      <FieldDescription id="patterns-hint" className="px-3.5 text-xs md:px-4">
        {t('grammar.pattern.hint')}
      </FieldDescription>
      <ol className="mt-2 space-y-3 empty:hidden @lg/field-group:space-y-2">
        {fields.map((field, index) => {
          const number = index + 1
          const problems = errors.patterns?.[index]
          const errorId = `pattern-${index}-error`
          const errorProps = (name: 'label' | 'pattern') =>
            problems?.[name]
              ? { 'aria-invalid': true, 'aria-describedby': errorId }
              : {}

          return (
            <li key={field.id}>
              {/* Two lines on phones, one line where there is room */}
              <div className="grid grid-cols-[1fr_auto] items-center gap-1.5 @lg/field-group:grid-cols-[11rem_1fr_auto]">
                <Input
                  dir="auto"
                  autoComplete="off"
                  aria-label={t('grammar.pattern.label', { number })}
                  placeholder={t('grammar.pattern.labelPlaceholder')}
                  className="md:h-9"
                  {...errorProps('label')}
                  {...register(`patterns.${index}.label`)}
                />
                <Input
                  dir="auto"
                  autoComplete="off"
                  aria-label={t('grammar.pattern.pattern', { number })}
                  placeholder={t('grammar.pattern.patternPlaceholder')}
                  className="@max-lg/field-group:col-span-2 @max-lg/field-group:row-start-2 md:h-9"
                  {...errorProps('pattern')}
                  {...register(`patterns.${index}.pattern`)}
                />
                <Button
                  variant="ghost"
                  size="icon-lg"
                  title={t('grammar.pattern.remove', { number })}
                  aria-label={t('grammar.pattern.remove', { number })}
                  className="text-muted-foreground"
                  onClick={() => {
                    remove(index)
                    // The button that had the focus is gone
                    addButton.current?.focus()
                  }}
                >
                  <X aria-hidden="true" />
                </Button>
              </div>
              {problems && (
                <FieldError
                  id={errorId}
                  className="mt-1.5 px-3.5 text-xs md:px-4"
                >
                  {problems.pattern && problems.pattern.type !== 'too_big'
                    ? t('grammar.pattern.required')
                    : t('grammar.form.tooLong')}
                </FieldError>
              )}
            </li>
          )
        })}
      </ol>
      <div className="mt-1.5 flex flex-wrap gap-1">
        <Button
          ref={addButton}
          variant="ghost"
          className="text-xs text-muted-foreground md:h-8"
          // Stays in the page, so it can take the focus
          disabled={fields.length >= maxPatterns}
          onClick={() => append(emptyPattern)}
        >
          <Plus aria-hidden="true" />
          {t('grammar.pattern.add')}
        </Button>
        {isEmpty && (
          <Button
            variant="ghost"
            className="text-xs text-muted-foreground md:h-8"
            onClick={addSentenceTypes}
          >
            <Plus aria-hidden="true" />
            {t('grammar.pattern.sentenceTypes')}
          </Button>
        )}
      </div>
    </FieldSet>
  )
}
