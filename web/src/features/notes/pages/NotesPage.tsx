import { useEffect, useState } from 'react'
import { Pencil, Plus, Search } from 'lucide-react'
import { useTranslation } from 'react-i18next'
import { useSearchParams } from 'react-router'
import { ChoiceChip } from '@/components/common/ChoiceChip'
import { PageHeader } from '@/components/common/PageHeader'
import { ScrollRow } from '@/components/common/ScrollRow'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Skeleton } from '@/components/ui/skeleton'
import { FolderDialog } from '../components/FolderDialog'
import { NoteCard } from '../components/NoteCard'
import { useNewNote } from '../hooks/use-note'
import { useFolderActions, useFolders, useNotes } from '../hooks/use-notes'
import { noFolder } from '../lib/notes'

// Round and icon-only on phones, with a touch area of 40px
const smallAction =
  'relative text-muted-foreground max-md:size-8 max-md:px-0 max-md:after:absolute max-md:after:-inset-1'

export function NotesPage() {
  const { t } = useTranslation()
  const [query, setQuery] = useState('')
  const search = useDelayed(query.trim())
  const notes = useNotes(search)
  const folders = useFolders()
  const actions = useFolderActions()
  const newNote = useNewNote()

  // In the address, so going back from a note opens the same folder
  const [params, setParams] = useSearchParams()
  const chosen = params.get('folder')
  const folder = folders.data?.find(({ id }) => id === chosen)
  const filter = folder?.id ?? (chosen === noFolder ? noFolder : null)

  function choose(next: string | null) {
    setParams(next ? { folder: next } : {}, {
      replace: true,
      preventScrollReset: true,
    })
  }

  const found = notes.data ?? []
  const inFolder = (id: string | null) =>
    found.filter((note) => note.folderId === id)
  const visible =
    filter === null ? found : inFolder(filter === noFolder ? null : filter)
  const isReady = notes.data !== undefined && folders.data !== undefined
  const isError = notes.isError || folders.isError

  function emptyMessage() {
    if (!isReady || isError || visible.length > 0) return null
    if (search) return t('notes.noMatch')
    return t(filter === null ? 'notes.empty' : 'notes.emptyFolder')
  }

  return (
    <div className="@container">
      <PageHeader
        title={t('pages.notes.title')}
        description={t('pages.notes.description')}
        action={
          <Button onClick={() => newNote({ folderId: folder?.id })}>
            <Plus aria-hidden="true" />
            {t('notes.new')}
          </Button>
        }
      />

      <div className="relative mt-3 md:mt-5">
        <Search
          aria-hidden="true"
          className="pointer-events-none absolute start-4 top-1/2 size-4 -translate-y-1/2 text-muted-foreground"
        />
        <Input
          type="search"
          dir="auto"
          autoComplete="off"
          maxLength={200}
          aria-label={t('notes.search')}
          placeholder={t('notes.search')}
          value={query}
          onChange={(event) => setQuery(event.target.value)}
          className="bg-card px-10.5 md:h-11 md:px-10.5 dark:bg-card"
        />
      </div>

      {folders.data && (
        <fieldset className="mt-2 min-w-0">
          <legend className="sr-only">{t('notes.folder.filter')}</legend>
          <div className="flex items-center gap-2">
            <ScrollRow value={filter} count={folders.data.length}>
              <ChoiceChip
                type="radio"
                name="folder-filter"
                label={t('notes.all')}
                count={found.length}
                checked={filter === null}
                onChange={() => choose(null)}
              />
              {folders.data.map(({ id, name }) => (
                <ChoiceChip
                  key={id}
                  type="radio"
                  name="folder-filter"
                  label={name}
                  count={inFolder(id).length}
                  checked={filter === id}
                  onChange={() => choose(id)}
                />
              ))}
              {/* Without folders it would be the same as "All" */}
              {folders.data.length > 0 && (
                <ChoiceChip
                  type="radio"
                  name="folder-filter"
                  label={t('notes.folder.none')}
                  count={inFolder(null).length}
                  checked={filter === noFolder}
                  onChange={() => choose(noFolder)}
                />
              )}
            </ScrollRow>
            <div className="flex shrink-0 gap-2">
              {folder && (
                <FolderDialog
                  folder={folder}
                  onSave={(values) => actions.updateFolder(folder.id, values)}
                  onDelete={async () => {
                    await actions.deleteFolder(folder.id)
                    choose(null)
                  }}
                  trigger={
                    <Button
                      variant="ghost"
                      title={t('notes.folder.edit')}
                      aria-label={t('notes.folder.edit')}
                      className={`${smallAction} size-9 px-0`}
                    >
                      <Pencil aria-hidden="true" />
                    </Button>
                  }
                />
              )}
              <FolderDialog
                // Open the new folder, so the next note goes into it
                onSave={async (values) =>
                  choose(await actions.addFolder(values))
                }
                trigger={
                  <Button
                    variant="ghost"
                    className={`${smallAction} border-dashed border-input`}
                  >
                    <Plus aria-hidden="true" />
                    <span className="max-md:sr-only">
                      {t('notes.folder.new')}
                    </span>
                  </Button>
                }
              />
            </div>
          </div>
        </fieldset>
      )}

      {isError ? (
        <div role="alert" className="py-12 text-center">
          <p className="mb-4 text-sm text-muted-foreground">
            {t('notes.loadFailed')}
          </p>
          <Button
            onClick={() => {
              void notes.refetch()
              void folders.refetch()
            }}
          >
            {t('common.retry')}
          </Button>
        </div>
      ) : isReady ? (
        <ul className="mt-3 grid gap-3.5 empty:hidden md:mt-5 @xl:grid-cols-2 @4xl:grid-cols-3">
          {visible.map((note) => (
            <li key={note.id} className="min-w-0">
              <NoteCard
                note={note}
                folderName={
                  filter === null
                    ? folders.data?.find(({ id }) => id === note.folderId)?.name
                    : undefined
                }
              />
            </li>
          ))}
        </ul>
      ) : (
        // Appears only when loading is slow, so a fast answer does not flicker
        <div
          role="status"
          className="mt-4 grid animate-in gap-3.5 delay-300 duration-300 fill-mode-both fade-in-0 md:mt-6 @xl:grid-cols-2 @4xl:grid-cols-3"
        >
          <span className="sr-only">{t('notes.loading')}</span>
          {[1, 2, 3].map((key) => (
            <Skeleton key={key} className="h-36 rounded-2xl" />
          ))}
        </div>
      )}
      <p
        role="status"
        className="py-12 text-center text-sm text-muted-foreground empty:hidden"
      >
        {emptyMessage()}
      </p>
    </div>
  )
}

/** Follows the value after a short pause, so typing does not send a request per letter */
function useDelayed(value: string) {
  const [delayed, setDelayed] = useState(value)
  useEffect(() => {
    const timer = window.setTimeout(() => setDelayed(value), 250)
    return () => window.clearTimeout(timer)
  }, [value])
  return delayed
}
