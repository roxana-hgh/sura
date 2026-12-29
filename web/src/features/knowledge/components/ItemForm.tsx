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

const inputClass = 'h-11 pointer-coarse:text-base'
const textareaClass = 'min-h-20 resize-none pointer-coarse:text-base'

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
      <FieldGroup className="min-h-0 flex-1 overflow-y-auto p-5">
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
              className="h-12 text-lg font-semibold md:text-lg"
              {...props}
              {...register('term')}
            />
          )}
        </FormField>
        <FieldSet
          className="min-w-0 gap-1.5"
          aria-describedby="item-categories-note"
        >
          <FieldLegend variant="label" className="mb-0">
            {t('knowledge.item.categories')}
          </FieldLegend>
          <div className="flex flex-wrap gap-2">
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
          <FieldDescription id="item-categories-note" className="text-xs">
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
      </FieldGroup>
      <div className="border-t p-4">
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
