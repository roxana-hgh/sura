import type { ReactElement } from 'react'
import { useTranslation } from 'react-i18next'
import {
  Sheet,
  SheetContent,
  SheetHeader,
  SheetTitle,
} from '@/components/ui/sheet'
import type { KnowledgeCategory } from '../lib/knowledge'
import type { ItemValues } from '../schemas/item.schema'
import { ItemForm } from './ItemForm'

type Props = {
  categories: KnowledgeCategory[]
  defaultValues: ItemValues
  open: boolean
  onOpenChange: (open: boolean) => void
  /** A SheetTrigger, when a button opens the panel */
  trigger?: ReactElement
  onCreate: (values: ItemValues) => Promise<void>
}

/** The side panel with the form for a new item */
export function NewItemSheet({
  categories,
  defaultValues,
  open,
  onOpenChange,
  trigger,
  onCreate,
}: Props) {
  const { t } = useTranslation()

  return (
    <Sheet open={open} onOpenChange={onOpenChange}>
      {trigger}
      <SheetContent className="gap-0 data-[side=right]:w-full data-[side=right]:sm:max-w-md">
        <SheetHeader className="border-b pe-12 md:ps-5">
          <SheetTitle className="text-heading max-md:text-base font-semibold tracking-tight">
            {t('knowledge.item.title')}
          </SheetTitle>
        </SheetHeader>
        {/* Unmounts when the panel closes, so it always starts again */}
        <ItemForm
          categories={categories}
          defaultValues={defaultValues}
          submitLabel={t('knowledge.item.submit')}
          onSubmit={onCreate}
        />
      </SheetContent>
    </Sheet>
  )
}
