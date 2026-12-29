import { useState } from 'react'
import { Plus } from 'lucide-react'
import { useTranslation } from 'react-i18next'
import { Button } from '@/components/ui/button'
import {
  Sheet,
  SheetContent,
  SheetHeader,
  SheetTitle,
  SheetTrigger,
} from '@/components/ui/sheet'
import type { KnowledgeCategory } from '../lib/knowledge'
import type { ItemValues } from '../schemas/item.schema'
import { ItemForm } from './ItemForm'

type Props = {
  categories: KnowledgeCategory[]
  /** Already chosen when the form opens */
  defaultCategoryIds: string[]
  onCreate: (values: ItemValues) => Promise<void>
}

/** The "Add" button and the side panel with the form */
export function AddItemSheet({
  categories,
  defaultCategoryIds,
  onCreate,
}: Props) {
  const { t } = useTranslation()
  const [open, setOpen] = useState(false)

  return (
    // A click outside does not close it, so a half-written item is not lost
    <Sheet open={open} onOpenChange={setOpen} disablePointerDismissal>
      <SheetTrigger render={<Button className="max-md:h-11" />}>
        <Plus aria-hidden="true" />
        {t('knowledge.item.add')}
      </SheetTrigger>
      <SheetContent className="gap-0 data-[side=right]:w-full data-[side=right]:sm:max-w-md">
        <SheetHeader className="border-b px-5 pe-12">
          <SheetTitle className="text-heading font-semibold tracking-tight">
            {t('knowledge.item.title')}
          </SheetTitle>
        </SheetHeader>
        {/* Unmounts when the panel closes, so it always opens empty */}
        <ItemForm
          categories={categories}
          defaultValues={{
            term: '',
            categoryIds: defaultCategoryIds,
            meaning: '',
            translation: '',
            examples: '',
          }}
          submitLabel={t('knowledge.item.submit')}
          onSubmit={async (values) => {
            await onCreate(values)
            setOpen(false)
          }}
        />
      </SheetContent>
    </Sheet>
  )
}
