import { zodResolver } from '@hookform/resolvers/zod'
import { useForm } from 'react-hook-form'
import { useTranslation } from 'react-i18next'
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
import type { KnowledgeCategory } from '../lib/knowledge'
import { itemSchema, type ItemValues } from '../schemas/item.schema'
import { CategoryChip } from './CategoryChip'
import { ItemMoreOptions } from './ItemMoreOptions'

const inputClass = 'md:h-11'
const textareaClass = 'min-h-16 resize-none md:min-h-20'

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
  const {
    register,
    control,
    handleSubmit,
    setError,
    formState: { errors, isSubmitting },
  } = useForm<ItemValues>({
    resolver: zodResolver(itemSchema),
    defaultValues,
  })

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
      <FieldGroup className="min-h-0 flex-1 gap-4 overflow-y-auto p-4 md:gap-5 md:p-5">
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
              className="text-base font-semibold md:h-12 md:text-lg"
              {...props}
              {...register('term')}
            />
          )}
        </FormField>
        <FieldSet
          className="min-w-0 gap-1.5"
          aria-describedby="item-categories-note"
        >
          <FieldLegend
            variant="label"
            className="mb-0 px-3.5 max-md:mb-1.5 md:px-4"
          >
            {t('knowledge.item.categories')}
          </FieldLegend>
          <div className="flex flex-wrap gap-1.5 md:gap-2">
            {categories.map(({ id, name, color }) => (
              <CategoryChip
                key={id}
                type="checkbox"
                label={name}
                color={color}
                value={id}
                {...register('categoryIds')}
              />
            ))}
          </div>
          <FieldDescription
            id="item-categories-note"
            className="px-3.5 text-xs md:px-4"
          >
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
        <FormField
          label={t('knowledge.item.examples')}
          hint={t('knowledge.item.examplesHint')}
          error={errors.examples && t('knowledge.item.examplesTooLong')}
        >
          {(props) => (
            <Textarea
              dir="auto"
              className={textareaClass}
              {...props}
              {...register('examples')}
            />
          )}
        </FormField>
        <ItemMoreOptions
          control={control}
          register={register}
          // Open when editing an item that already uses one of these fields
          defaultOpen={Boolean(
            defaultValues.type ||
            defaultValues.partOfSpeech ||
            defaultValues.pronunciation ||
            defaultValues.level,
          )}
          pronunciationError={
            errors.pronunciation && t('knowledge.item.tooLong')
          }
        />
      </FieldGroup>
      <div className="border-t p-3 md:p-4">
        <p role="alert" className="mb-3 text-sm text-destructive empty:hidden">
          {errors.root && t('common.saveFailed')}
        </p>
        <Button
          type="submit"
          size="lg"
          className="w-full"
          disabled={isSubmitting}
        >
          {isSubmitting ? t('common.saving') : submitLabel}
        </Button>
      </div>
    </form>
  )
}
