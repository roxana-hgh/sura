import { useState, type ReactElement, type ReactNode } from 'react'
import { zodResolver } from '@hookform/resolvers/zod'
import { useForm } from 'react-hook-form'
import { useTranslation } from 'react-i18next'
import { ConfirmDialog } from '@/components/common/ConfirmDialog'
import { FormField } from '@/components/common/FormField'
import { Button } from '@/components/ui/button'
import {
  Dialog,
  DialogClose,
  DialogContent,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from '@/components/ui/dialog'
import { FieldLegend, FieldSet } from '@/components/ui/field'
import { Input } from '@/components/ui/input'
import { errorStatus } from '@/lib/api'
import { cn } from '@/lib/utils'
import {
  categoryColorClasses,
  categoryColors,
  type CategoryColor,
} from '@/lib/category-colors'
import { categorySchema, type CategoryValues } from '@/lib/category.schema'

type Category = CategoryValues & { id: string }

type Props = {
  /** The button that opens it */
  trigger: ReactElement
  categories: Category[]
  /** The category to edit. Without it, the form makes a new one */
  category?: Category
  /** Says what happens to the content of the category, before deleting it */
  deleteDescription?: string
  /** When it rejects, the form stays open and shows an error */
  onSave: (values: CategoryValues) => Promise<void>
  onDelete?: () => Promise<void>
}

/** The small form for a new category, or for editing and deleting one */
export function CategoryDialog({
  trigger,
  categories,
  category,
  deleteDescription = '',
  onSave,
  onDelete,
}: Props) {
  const { t } = useTranslation()
  const [open, setOpen] = useState(false)

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger render={trigger} />
      {/* Near the top, so the phone keyboard does not cover it */}
      <DialogContent
        showCloseButton={false}
        className="top-[12vh] translate-y-0 max-md:gap-3 max-md:p-4"
      >
        <DialogHeader>
          <DialogTitle>
            {t(category ? 'category.edit' : 'category.new')}
          </DialogTitle>
        </DialogHeader>
        {/* Unmounts when the dialog closes, so it always starts fresh */}
        <CategoryForm
          category={category}
          categories={categories}
          onSave={async (values) => {
            await onSave(values)
            setOpen(false)
          }}
        >
          {category && onDelete && (
            <ConfirmDialog
              trigger={
                <Button
                  variant="ghost"
                  className="-ms-3 me-auto text-destructive hover:text-destructive max-md:px-3"
                >
                  {t('common.delete')}
                </Button>
              }
              title={t('category.deleteTitle', {
                name: category.name,
              })}
              description={deleteDescription}
              confirmLabel={t('category.delete')}
              onConfirm={async () => {
                await onDelete()
                setOpen(false)
              }}
            />
          )}
        </CategoryForm>
      </DialogContent>
    </Dialog>
  )
}

// The first color no category has yet, or the one used the least
function leastUsedColor(categories: Category[]) {
  const uses = (color: CategoryColor) =>
    categories.filter((category) => category.color === color).length
  return categoryColors.reduce((best, color) =>
    uses(color) < uses(best) ? color : best,
  )
}

type FormProps = Pick<Props, 'category' | 'categories' | 'onSave'> & {
  /** Shown at the start of the button row */
  children?: ReactNode
}

function CategoryForm({ category, categories, onSave, children }: FormProps) {
  const { t } = useTranslation()
  const {
    register,
    handleSubmit,
    setError,
    formState: { errors, isSubmitting },
  } = useForm<CategoryValues>({
    resolver: zodResolver(categorySchema),
    defaultValues: category ?? {
      name: '',
      color: leastUsedColor(categories),
    },
  })

  async function onSubmit(values: CategoryValues) {
    const name = values.name.toLowerCase()
    const isTaken = categories.some(
      (other) => other.id !== category?.id && other.name.toLowerCase() === name,
    )
    if (isTaken) {
      setError('name', { type: 'taken' }, { shouldFocus: true })
      return
    }
    try {
      await onSave(values)
    } catch (error) {
      // 409: the name was taken in the meantime, for example in another tab
      if (errorStatus(error) === 409) {
        setError('name', { type: 'taken' }, { shouldFocus: true })
      } else {
        setError('root', { type: 'failed' })
      }
    }
  }

  return (
    <form
      noValidate
      onSubmit={handleSubmit(onSubmit)}
      className="flex flex-col gap-4 md:gap-5"
    >
      <FormField
        label={t('category.name')}
        error={
          errors.name &&
          t(
            errors.name.type === 'taken'
              ? 'category.nameTaken'
              : 'category.nameInvalid',
          )
        }
      >
        {(props) => (
          <Input
            dir="auto"
            autoComplete="off"
            className="md:h-11"
            {...props}
            {...register('name')}
          />
        )}
      </FormField>

      <FieldSet className="gap-0">
        <FieldLegend variant="label" className="px-3.5 md:px-4">
          {t('category.color')}
        </FieldLegend>
        {/* One row: the full width on phones, side by side from sm */}
        <div className="-mx-1.5 grid grid-cols-8 sm:me-0 sm:w-fit">
          {categoryColors.map((color) => (
            <label
              key={color}
              title={t(`category.colors.${color}`)}
              className="relative grid h-9 cursor-pointer place-items-center sm:size-10"
            >
              <input
                type="radio"
                value={color}
                aria-label={t(`category.colors.${color}`)}
                className="peer sr-only"
                {...register('color')}
              />
              <span
                className={cn(
                  'size-6 rounded-full sm:size-7 ring-offset-2 ring-offset-popover peer-checked:ring-2 peer-checked:ring-foreground peer-focus-visible:outline-2 peer-focus-visible:outline-offset-5 peer-focus-visible:outline-ring',
                  categoryColorClasses[color].dot,
                )}
              />
            </label>
          ))}
        </div>
      </FieldSet>

      <p role="alert" className="text-sm text-destructive empty:hidden">
        {errors.root && t('common.saveFailed')}
      </p>
      <DialogFooter>
        {children}
        <DialogClose
          render={<Button variant="ghost" className="max-md:px-3" />}
        >
          {t('common.cancel')}
        </DialogClose>
        <Button type="submit" isLoading={isSubmitting}>
          {isSubmitting
            ? t('common.saving')
            : t(category ? 'common.save' : 'category.submit')}
        </Button>
      </DialogFooter>
    </form>
  )
}
