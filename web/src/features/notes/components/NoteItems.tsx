import { BookOpen } from 'lucide-react'
import { useTranslation } from 'react-i18next'
import { SheetTrigger } from '@/components/ui/sheet'
import { ItemSheet } from '@/features/knowledge/components/ItemSheet'
import {
  useKnowledge,
  useKnowledgeActions,
} from '@/features/knowledge/hooks/use-knowledge'
import { matchesSearch } from '@/features/knowledge/lib/knowledge'
import { LinkPicker, linkChipClass } from './LinkPicker'

type Props = { itemIds: string[]; onChange: (itemIds: string[]) => void }

/** The knowledge items of a note. A click on one opens its side panel. */
export function NoteItems({ itemIds, onChange }: Props) {
  const { t } = useTranslation()
  const { items, categories = [], isError, retry } = useKnowledge()
  const actions = useKnowledgeActions()
  // Without the items that were deleted in the meantime
  const linked = (items ?? []).filter(({ id }) => itemIds.includes(id))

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
            <SheetTrigger className={linkChipClass}>
              <BookOpen aria-hidden="true" />
              <span dir="auto" className="truncate">
                {item.term}
              </span>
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
        problem={
          isError
            ? { text: t('knowledge.loadFailed'), onRetry: retry }
            : undefined
        }
        matches={matchesSearch}
        describe={({ term, meaning }) => [term, meaning]}
        chosen={linked.map(({ id }) => id)}
        onChange={onChange}
      />
    </>
  )
}
