import { NotebookPen, Plus } from 'lucide-react'
import { useTranslation } from 'react-i18next'
import { Link } from 'react-router'
import { Button } from '@/components/ui/button'
import { useNewNote } from '../hooks/use-note'
import { useNotes } from '../hooks/use-notes'

type Props = {
  /** What the id belongs to: a knowledge item or a grammar topic */
  kind: 'itemIds' | 'topicIds'
  id: string
}

/** The notes that are linked to a record, and a button for a new one */
export function LinkedNotes({ kind, id }: Props) {
  const { t } = useTranslation()
  const { data: notes = [] } = useNotes()
  const newNote = useNewNote()
  const linked = notes.filter((note) => note[kind].includes(id))

  return (
    <>
      <ul>
        {linked.map((note) => (
          <li key={note.id}>
            <Link
              to={`/notes/${note.id}`}
              className="-mx-2 flex min-h-9 items-center gap-2 rounded-lg px-2 text-sm outline-none hover:bg-muted focus-visible:ring-2 focus-visible:ring-ring"
            >
              <NotebookPen
                aria-hidden="true"
                className="size-4 shrink-0 text-muted-foreground"
              />
              <span dir="auto" className="truncate">
                {note.title || note.preview || t('notes.untitled')}
              </span>
            </Link>
          </li>
        ))}
      </ul>
      <Button
        variant="ghost"
        size="sm"
        className="-ms-2.5 text-xs font-normal text-muted-foreground max-md:h-9"
        onClick={() => newNote({ [kind]: [id] })}
      >
        <Plus aria-hidden="true" />
        {t('notes.add')}
      </Button>
    </>
  )
}
