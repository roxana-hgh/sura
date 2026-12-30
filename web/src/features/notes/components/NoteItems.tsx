import { useTranslation } from 'react-i18next'
import { SheetTrigger } from '@/components/ui/sheet'
import { ItemSheet } from '@/features/knowledge/components/ItemSheet'
import {
  useKnowledge,
  useKnowledgeActions,
} from '@/features/knowledge/hooks/use-knowledge'
import { matchesSearch } from '@/features/knowledge/lib/knowledge'
import { LinkPicker } from './LinkPicker'

type Props = { itemIds: string[]; onChange: (itemIds: string[]) => void }

/** The knowledge items of a note. A click on one opens its side panel. */
export function NoteItems({ itemIds, onChange }: Props) {
  const { t } = useTranslation()
  const { items = [], categories = [] } = useKnowledge()
  const actions = useKnowledgeActions()
  // Without the items that were deleted in the meantime
  const linked = items.filter(({ id }) => itemIds.includes(id))

  return (
    <>
      {linked.map((item) => (
        <ItemSheet
          key={item.id}
          item={item}
          categories={categories}
          onUpdate={(values) => actions.updateItem(item.id, values)}
          onDelete={() => actions.deleteItem(item.id)}
          trigger={
            <SheetTrigger
              dir="auto"
              className="h-8 max-w-48 cursor-pointer truncate rounded-full bg-accent px-3 text-xs font-medium text-accent-foreground outline-none focus-visible:ring-2 focus-visible:ring-ring md:h-7"
            >
              {item.term}
            </SheetTrigger>
          }
        />
      ))}
      <LinkPicker
        label={t('notes.items.link')}
        title={t('notes.items.title')}
        searchLabel={t('knowledge.search')}
        emptyText={t('knowledge.empty')}
        records={items}
        matches={matchesSearch}
        describe={({ term, meaning }) => [term, meaning]}
        chosen={linked.map(({ id }) => id)}
        onChange={onChange}
      />
    </>
  )
}
