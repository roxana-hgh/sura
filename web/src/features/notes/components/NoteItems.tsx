import { useState } from 'react'
import { Link2 } from 'lucide-react'
import { useTranslation } from 'react-i18next'
import { Button } from '@/components/ui/button'
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from '@/components/ui/dialog'
import { Input } from '@/components/ui/input'
import { SheetTrigger } from '@/components/ui/sheet'
import { ItemSheet } from '@/features/knowledge/components/ItemSheet'
import {
  useKnowledge,
  useKnowledgeActions,
} from '@/features/knowledge/hooks/use-knowledge'
import {
  matchesSearch,
  type KnowledgeItem,
} from '@/features/knowledge/lib/knowledge'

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
      <Dialog>
        <DialogTrigger
          render={
            <Button
              variant="ghost"
              size="sm"
              className="text-xs font-normal text-muted-foreground max-md:h-8"
            />
          }
        >
          <Link2 aria-hidden="true" />
          {t('notes.items.link')}
        </DialogTrigger>
        <DialogContent className="top-[12vh] translate-y-0 max-md:p-4">
          <DialogHeader>
            <DialogTitle>{t('notes.items.title')}</DialogTitle>
          </DialogHeader>
          <ItemPicker
            items={items}
            chosen={linked.map(({ id }) => id)}
            onChange={onChange}
          />
        </DialogContent>
      </Dialog>
    </>
  )
}

function ItemPicker({
  items,
  chosen,
  onChange,
}: {
  items: KnowledgeItem[]
  chosen: string[]
  onChange: (itemIds: string[]) => void
}) {
  const { t } = useTranslation()
  const [query, setQuery] = useState('')
  // The linked ones first. Fixed while it is open, so no row jumps on a click.
  const [first] = useState(chosen)
  const found = items
    .filter((item) => matchesSearch(item, query))
    .sort((a, b) => Number(first.includes(b.id)) - Number(first.includes(a.id)))

  function toggle(id: string) {
    onChange(
      chosen.includes(id)
        ? chosen.filter((other) => other !== id)
        : [...chosen, id],
    )
  }

  return (
    <div className="min-w-0">
      <Input
        type="search"
        dir="auto"
        autoComplete="off"
        aria-label={t('knowledge.search')}
        placeholder={t('knowledge.search')}
        value={query}
        onChange={(event) => setQuery(event.target.value)}
      />
      <ul className="scrollbar-slim mt-2 max-h-[45vh] overflow-y-auto">
        {found.map((item) => (
          <li key={item.id}>
            <label className="flex min-h-10 cursor-pointer items-center gap-3 rounded-xl px-3 py-1.5 hover:bg-muted has-focus-visible:bg-muted">
              <input
                type="checkbox"
                checked={chosen.includes(item.id)}
                onChange={() => toggle(item.id)}
                className="size-4 shrink-0 accent-primary outline-offset-2"
              />
              <span className="min-w-0">
                <span dir="auto" className="block truncate font-medium">
                  {item.term}
                </span>
                {item.meaning && (
                  <span
                    dir="auto"
                    className="block truncate text-xs text-muted-foreground"
                  >
                    {item.meaning}
                  </span>
                )}
              </span>
            </label>
          </li>
        ))}
      </ul>
      <p
        role="status"
        className="px-3 py-4 text-sm text-muted-foreground empty:hidden"
      >
        {found.length === 0 &&
          t(items.length === 0 ? 'knowledge.empty' : 'search.empty')}
      </p>
    </div>
  )
}
