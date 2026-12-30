import { Folder, Link2 } from 'lucide-react'
import { useTranslation } from 'react-i18next'
import { Link } from 'react-router'
import type { NoteSummary } from '../lib/notes'

type Props = {
  note: NoteSummary
  /** Not set when the note has no folder, or when all cards have the same */
  folderName?: string
}

/** A click anywhere on the card opens the note. */
export function NoteCard({ note, folderName }: Props) {
  const { t, i18n } = useTranslation()
  const date = new Date(note.updatedAt)
  const isThisYear = date.getFullYear() === new Date().getFullYear()

  return (
    <article className="relative flex h-full min-h-32 min-w-0 flex-col rounded-2xl border bg-card p-4.5 transition-colors hover:border-muted-foreground/40 has-focus-visible:ring-2 has-focus-visible:ring-ring">
      <h2 className="font-heading text-section font-bold tracking-tight">
        {/* after: stretches the link over the whole card */}
        <Link
          to={`/notes/${note.id}`}
          dir="auto"
          className="line-clamp-2 wrap-break-word outline-none after:absolute after:inset-0 after:rounded-2xl"
        >
          {note.title || (
            <span className="text-muted-foreground">{t('notes.untitled')}</span>
          )}
        </Link>
      </h2>
      {note.preview && (
        <p
          dir="auto"
          className="mt-1.5 line-clamp-4 text-sm wrap-break-word text-muted-foreground"
        >
          {note.preview}
        </p>
      )}
      <p className="mt-auto flex items-center gap-3 pt-4 text-xs text-muted-foreground">
        <time dateTime={note.updatedAt} className="shrink-0">
          {new Intl.DateTimeFormat(i18n.language, {
            day: 'numeric',
            month: 'short',
            year: isThisYear ? undefined : 'numeric',
          }).format(date)}
        </time>
        {folderName && (
          <span className="flex min-w-0 items-center gap-1">
            <Folder aria-hidden="true" className="size-3.5 shrink-0" />
            <span dir="auto" className="truncate">
              {folderName}
            </span>
          </span>
        )}
        {note.itemIds.length > 0 && (
          <span className="ms-auto flex shrink-0 items-center gap-1 tabular-nums">
            <Link2 aria-hidden="true" className="size-3.5" />
            <span aria-hidden="true">{note.itemIds.length}</span>
            <span className="sr-only">
              {t('notes.linkedCount', { count: note.itemIds.length })}
            </span>
          </span>
        )}
      </p>
    </article>
  )
}
