import { NotebookPen, Plus } from 'lucide-react'
import { useTranslation } from 'react-i18next'
import { Link } from 'react-router'
import { Button } from '@/components/ui/button'
import { useNewNote } from '@/features/notes/hooks/use-note'
import { useNotes } from '@/features/notes/hooks/use-notes'

/** The notes that are linked to an item, and a button for a new one */
export function ItemNotes({ itemId }: { itemId: string }) {
  const { t } = useTranslation()
  const { data: notes = [] } = useNotes()
  const newNote = useNewNote()
  const linked = notes.filter((note) => note.itemIds.includes(itemId))

  return (
    <>
      <ul>
        {linked.map(({ id, title, preview }) => (
          <li key={id}>
            <Link
              to={`/notes/${id}`}
              className="-mx-2 flex min-h-9 items-center gap-2 rounded-lg px-2 text-sm outline-none hover:bg-muted focus-visible:ring-2 focus-visible:ring-ring"
            >
              <NotebookPen
                aria-hidden="true"
                className="size-4 shrink-0 text-muted-foreground"
              />
              <span dir="auto" className="truncate">
                {title || preview || t('notes.untitled')}
              </span>
            </Link>
          </li>
        ))}
      </ul>
      <Button
        variant="ghost"
        size="sm"
        className="-ms-2.5 text-xs font-normal text-muted-foreground max-md:h-9"
        onClick={() => newNote({ itemIds: [itemId] })}
      >
        <Plus aria-hidden="true" />
        {t('knowledge.item.addNote')}
      </Button>
    </>
  )
}
