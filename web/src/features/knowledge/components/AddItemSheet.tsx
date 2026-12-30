import { useState } from 'react'
import { Plus } from 'lucide-react'
import { useTranslation } from 'react-i18next'
import { Button } from '@/components/ui/button'
import { SheetTrigger } from '@/components/ui/sheet'
import type { KnowledgeCategory } from '../lib/knowledge'
import { emptyItemValues, type ItemValues } from '../schemas/item.schema'
import { NewItemSheet } from './NewItemSheet'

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
    <NewItemSheet
      categories={categories}
      defaultValues={{ ...emptyItemValues, categoryIds: defaultCategoryIds }}
      open={open}
      onOpenChange={setOpen}
      trigger={
        <SheetTrigger render={<Button />}>
          <Plus aria-hidden="true" />
          {t('knowledge.item.add')}
        </SheetTrigger>
      }
      onCreate={async (values) => {
        await onCreate(values)
        setOpen(false)
      }}
    />
  )
}
