import { zodResolver } from '@hookform/resolvers/zod'
import { useState } from 'react'
import { useForm } from 'react-hook-form'
import { useTranslation } from 'react-i18next'
import { ChoiceChip } from '@/components/common/ChoiceChip'
import { FillWithSura } from '@/components/common/FillWithSura'
import { FormField } from '@/components/common/FormField'
import { Button } from '@/components/ui/button'
import {
  FieldDescription,
  FieldGroup,
  FieldLegend,
  FieldSet,
} from '@/components/ui/field'
import { Input } from '@/components/ui/input'
import { Textarea } from '@/components/ui/textarea'
import { useFillWithSura } from '../hooks/use-fill-with-sura'
import { categoryColorClasses } from '@/lib/category-colors'
import type { KnowledgeCategory } from '../lib/knowledge'
import { itemSchema, type ItemValues } from '../schemas/item.schema'
import { ExampleFields } from './ExampleFields'
import { ItemMoreOptions } from './ItemMoreOptions'

const inputClass = 'md:h-9'
const textareaClass = 'min-h-16 resize-none md:py-2'

type Props = {
  categories: KnowledgeCategory[]
  defaultValues: ItemValues
  submitLabel: string
  /** When it rejects, the form stays open and shows an error */
  onSubmit: (values: ItemValues) => Promise<void>
}

/** The form inside the side panel, for a new item and for editing one */
export function ItemForm({
  categories,
  defaultValues,
  submitLabel,
  onSubmit,
}: Props) {
  const { t } = useTranslation()
  const form = useForm<ItemValues>({
    resolver: zodResolver(itemSchema),
    defaultValues,
  })
  const {
    register,
    control,
    handleSubmit,
    setError,
    formState: { errors, isSubmitting },
  } = form
  const fillRequest = useFillWithSura(form)
  const [moreOpen, setMoreOpen] = useState(
    // Open when editing an item that already uses one of these fields
    Boolean(
      defaultValues.explanation ||
      defaultValues.type ||
      defaultValues.partOfSpeech ||
      defaultValues.pronunciation ||
      defaultValues.level,
    ),
  )

  async function fill() {
    const isValid = await form.trigger('term', { shouldFocus: true })
    if (!isValid) return
    fillRequest.mutate(form.getValues('term').trim(), {
      // Some of the filled fields are in there, and the user should see them
      onSuccess: (filled) => filled && setMoreOpen(true),
    })
  }

  async function save(values: ItemValues) {
    try {
      await onSubmit({
        ...values,
        // A chosen category can be deleted in another tab in the meantime
        categoryIds: values.categoryIds.filter((id) =>
          categories.some((category) => category.id === id),
        ),
      })
    } catch {
      setError('root', { type: 'failed' })
    }
  }

  return (
    <form
      noValidate
      onSubmit={handleSubmit(save)}
      className="flex min-h-0 flex-1 flex-col"
    >
      {/* The end padding is 6px smaller: that is the width of the scrollbar */}
      <FieldGroup className="scrollbar-slim min-h-0 flex-1 gap-4 overflow-y-auto p-4 **:data-[slot=field-label]:text-xs md:ps-5 pointer-fine:pe-2.5 md:pointer-fine:pe-3.5">
        <FormField
          label={t('knowledge.item.term')}
          error={
            errors.term &&
            t(
              errors.term.type === 'too_big'
                ? 'knowledge.item.tooLong'
                : 'knowledge.item.termRequired',
            )
          }
        >
          {(props) => (
            <Input
              autoFocus
              dir="auto"
              autoComplete="off"
              className="font-semibold md:h-9"
              // The answer must belong to the term that is in the field
              readOnly={fillRequest.isPending}
              {...props}
              {...register('term')}
            />
          )}
        </FormField>
        <FillWithSura
          request={fillRequest}
          filled={fillRequest.data === true}
          onClick={() => void fill()}
        />
        <FieldSet
          className="min-w-0 gap-0"
          aria-describedby="item-categories-note"
        >
          <FieldLegend
            variant="label"
            className="mb-2 px-3.5 md:px-4 md:data-[variant=label]:text-xs"
          >
            {t('knowledge.item.categories')}
          </FieldLegend>
          <div className="flex flex-wrap gap-2 md:gap-1.5">
            {categories.map(({ id, name, color }) => (
              <ChoiceChip
                key={id}
                type="checkbox"
                compact
                label={name}
                dotClass={categoryColorClasses[color].dot}
                value={id}
                {...register('categoryIds')}
              />
            ))}
          </div>
          <FieldDescription id="item-categories-note" className="sr-only">
            {t('knowledge.item.categoriesHint')}
          </FieldDescription>
        </FieldSet>
        <FormField
          label={t('knowledge.item.meaning')}
          error={errors.meaning && t('knowledge.item.tooLong')}
        >
          {(props) => (
            <Textarea
              dir="auto"
              className={textareaClass}
              {...props}
              {...register('meaning')}
            />
          )}
        </FormField>
        <FormField
          label={t('knowledge.item.translation')}
          error={errors.translation && t('knowledge.item.tooLong')}
        >
          {(props) => (
            <Input
              dir="auto"
              autoComplete="off"
              className={inputClass}
              {...props}
              {...register('translation')}
            />
          )}
        </FormField>
        <ExampleFields control={control} register={register} errors={errors} />
        <ItemMoreOptions
          control={control}
          register={register}
          open={moreOpen}
          onOpenChange={setMoreOpen}
          errors={errors}
        />
      </FieldGroup>
      <div className="shrink-0 border-t px-4 py-3 md:px-5">
        <p role="alert" className="mb-3 text-sm text-destructive empty:hidden">
          {errors.root && t('common.saveFailed')}
        </p>
        <Button
          type="submit"
          size="lg"
          className="w-full md:h-9"
          isLoading={isSubmitting}
        >
          {isSubmitting ? t('common.saving') : submitLabel}
        </Button>
      </div>
    </form>
  )
}
