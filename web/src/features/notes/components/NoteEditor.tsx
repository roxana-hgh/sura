import { useEffect, useState } from 'react'
import { EditorContent, useEditor } from '@tiptap/react'
import { ArrowLeft, Check, Folder, Trash2 } from 'lucide-react'
import { useTranslation } from 'react-i18next'
import { ConfirmDialog } from '@/components/common/ConfirmDialog'
import { LeaveDialog } from '@/components/common/LeaveDialog'
import { Button } from '@/components/ui/button'
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select'
import { useGoBack } from '@/lib/use-go-back'
import { useNoteSaver } from '../hooks/use-note-saver'
import { useFolders } from '../hooks/use-notes'
import { noteExtensions } from '../lib/note-extensions'
import type { SaveStatus } from '../lib/note-saver'
import type { Note } from '../lib/notes'
import { KnowledgePeek } from './KnowledgePeek'
import { NoteItems } from './NoteItems'
import { SelectionMenu } from './SelectionActions'
import { NoteTopics } from './NoteTopics'
import { NoteToolbar } from './NoteToolbar'

/** How long the result of an action stays */
const noticeMs = 4000

type Notice = { key: 'savedToKnowledge' | 'linkedToGrammar' }

type Props = { note: Note; isNew: boolean }

/** One open note. There is no save button: every change is saved by itself. */
export function NoteEditor({ note, isNew }: Props) {
  const { t } = useTranslation()
  const goBack = useGoBack('/notes')
  const { saver, status, blocker } = useNoteSaver(note, isNew)
  const [title, setTitle] = useState(note.title)
  const [folderId, setFolderId] = useState(note.folderId)
  const [itemIds, setItemIds] = useState(note.itemIds)
  const [topicIds, setTopicIds] = useState(note.topicIds)
  // What the last action on selected words did. The card itself is gone by then
  const [notice, setNotice] = useState<Notice | null>(null)

  useEffect(() => {
    if (!notice) return
    const timer = setTimeout(() => setNotice(null), noticeMs)
    return () => clearTimeout(timer)
  }, [notice])

  const editor = useEditor({
    extensions: noteExtensions,
    content: note.content,
    editorProps: {
      attributes: {
        'aria-label': t('notes.text'),
        'aria-multiline': 'true',
        // The space below the text is part of it, so a click there works too
        class:
          'rich-text note-text min-h-[60svh] px-4 pt-5 pb-24 outline-none md:px-0 md:pt-6',
      },
      // Room for the sticky header and the tools (at the bottom on phones) when
      // the cursor scrolls into view
      scrollMargin: { top: 120, bottom: 80, left: 0, right: 0 },
    },
    onUpdate: ({ editor }) =>
      saver.change({ content: editor.isEmpty ? null : editor.getJSON() }),
  })

  return (
    <article className="mx-auto max-w-3xl">
      <h1 className="sr-only">{title || t('notes.untitled')}</h1>
      {/* On phones this takes the place of the app's top bar */}
      <div className="sticky top-0 z-20 flex h-14 items-center gap-2 bg-background/90 px-4 backdrop-blur-md md:static md:mb-3 md:h-auto md:px-0 md:backdrop-blur-none">
        <Button
          variant="ghost"
          className="-ms-3 text-muted-foreground"
          onClick={goBack}
        >
          <ArrowLeft aria-hidden="true" className="rtl:rotate-180" />
          {t('notes.back')}
        </Button>
        <SaveState
          status={status}
          notice={notice}
          onRetry={() => void saver.flush()}
        />
        <ConfirmDialog
          trigger={
            <Button
              variant="ghost"
              size="icon-lg"
              title={t('notes.delete')}
              aria-label={t('notes.delete')}
              className="-me-2 text-muted-foreground hover:text-destructive"
            >
              <Trash2 aria-hidden="true" />
            </Button>
          }
          title={t('notes.deleteTitle')}
          description={t('notes.deleteDescription')}
          confirmLabel={t('notes.delete')}
          onConfirm={async () => {
            await saver.delete()
            goBack()
          }}
        />
      </div>

      <div>
        <div className="px-4 pt-3 pb-4 md:px-0 md:pt-4 md:pb-5">
          <textarea
            // A new note is ready to type in
            autoFocus={isNew}
            dir="auto"
            rows={1}
            maxLength={200}
            aria-label={t('notes.title')}
            placeholder={t('notes.title')}
            value={title}
            onChange={(event) => {
              // Long titles wrap, but a title has no line breaks of its own
              const next = event.target.value.replace(/\n/g, ' ')
              setTitle(next)
              saver.change({ title: next })
            }}
            onKeyDown={(event) => {
              if (event.key !== 'Enter' || event.nativeEvent.isComposing) return
              event.preventDefault()
              editor.commands.focus('start')
            }}
            className="block field-sizing-content w-full resize-none bg-transparent font-heading text-heading font-bold tracking-tight outline-none selection:bg-primary selection:text-primary-foreground placeholder:text-muted-foreground/70 md:text-2xl"
          />
          {/* Phones: one row that scrolls sideways, edge to edge. Desktop: it wraps */}
          <div className="mt-2 flex items-center gap-1.5 py-1 max-md:-mx-4 max-md:overflow-x-auto max-md:px-2 max-md:[scrollbar-width:none] md:-ms-2 md:flex-wrap">
            <FolderSelect
              value={folderId}
              onChange={(next) => {
                setFolderId(next)
                saver.change({ folderId: next })
              }}
            />
            <NoteItems
              itemIds={itemIds}
              onChange={(next) => {
                setItemIds(next)
                saver.change({ itemIds: next })
              }}
            />
            <NoteTopics
              topicIds={topicIds}
              onChange={(next) => {
                setTopicIds(next)
                saver.change({ topicIds: next })
              }}
            />
          </div>
        </div>
        <NoteToolbar editor={editor} />
        <EditorContent editor={editor} />
        <KnowledgePeek editor={editor} />
        <SelectionMenu
          editor={editor}
          onItemCreated={(itemId) => {
            setNotice({ key: 'savedToKnowledge' })
            // Also among the linked items above the text
            if (itemIds.includes(itemId)) return
            const next = [...itemIds, itemId]
            setItemIds(next)
            saver.change({ itemIds: next })
          }}
          onTopicLinked={(topicId) => {
            setNotice({ key: 'linkedToGrammar' })
            if (topicIds.includes(topicId)) return
            const next = [...topicIds, topicId]
            setTopicIds(next)
            saver.change({ topicIds: next })
          }}
        />
      </div>

      {blocker.state === 'blocked' &&
        (status === 'failed' || status === 'tooLong') && (
          <LeaveDialog
            description={t('notes.leaveDescription')}
            onStay={blocker.reset}
            onLeave={blocker.proceed}
          />
        )}
    </article>
  )
}

function SaveState({
  status,
  notice,
  onRetry,
}: {
  status: SaveStatus
  notice: Notice | null
  onRetry: () => void
}) {
  const { t } = useTranslation()
  const hasProblem = status === 'failed' || status === 'tooLong'
  const shownNotice = hasProblem ? null : notice

  return (
    <div className="ms-auto flex min-w-0 items-center gap-1 text-xs text-muted-foreground">
      {/* Stays in the page, so screen readers announce it. A failed save of the
          note is more important */}
      <p
        role="status"
        className="flex items-center gap-1 truncate text-foreground empty:hidden"
      >
        {shownNotice && (
          <>
            <Check
              aria-hidden="true"
              className="size-3.5 shrink-0 text-accent-foreground"
            />
            {t(`notes.selection.${shownNotice.key}`)}
          </>
        )}
      </p>
      {!shownNotice && status === 'saving' && t('common.saving')}
      {!shownNotice && status === 'saved' && t('common.saved')}
      <p role="alert" className="text-destructive empty:hidden">
        {status === 'failed' && t('notes.saveFailed')}
        {status === 'tooLong' && t('notes.tooLong')}
      </p>
      {status === 'failed' && (
        <Button variant="ghost" size="sm" onClick={onRetry}>
          {t('common.retry')}
        </Button>
      )}
    </div>
  )
}

function FolderSelect({
  value,
  onChange,
}: {
  value: string | null
  onChange: (value: string | null) => void
}) {
  const { t } = useTranslation()
  const { data: folders = [] } = useFolders()
  const items = [
    { value: null, label: t('notes.folder.none') },
    ...folders.map(({ id, name }) => ({ value: id, label: name })),
  ]
  // The folder can be deleted in another tab
  const known = items.some((item) => item.value === value) ? value : null

  return (
    <Select items={items} value={known} onValueChange={onChange}>
      <SelectTrigger
        aria-label={t('notes.folder.label')}
        className="h-8 max-w-48 shrink-0 border-transparent px-2 text-xs text-muted-foreground hover:bg-muted md:h-7 md:px-2 dark:bg-transparent"
      >
        <Folder aria-hidden="true" className="size-3.5!" />
        <SelectValue className="truncate" />
      </SelectTrigger>
      <SelectContent>
        {items.map((item) => (
          <SelectItem key={item.value ?? 'none'} value={item.value}>
            {item.label}
          </SelectItem>
        ))}
      </SelectContent>
    </Select>
  )
}
