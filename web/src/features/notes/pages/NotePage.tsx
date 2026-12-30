import { useTranslation } from 'react-i18next'
import { Link, useParams } from 'react-router'
import { Button } from '@/components/ui/button'
import { Skeleton } from '@/components/ui/skeleton'
import { errorStatus } from '@/lib/api'
import { NoteEditor } from '../components/NoteEditor'
import { useNote } from '../hooks/use-note'

export function NotePage() {
  const { t } = useTranslation()
  const { noteId = '' } = useParams()
  const { data, error, refetch } = useNote(noteId)

  // The key starts a new editor when another note opens
  if (data) return <NoteEditor key={noteId} {...data} />

  if (error) {
    const status = errorStatus(error)
    // 400: the id in the address is not a real one
    const isMissing = status === 404 || status === 400
    return (
      <div role="alert" className="px-5 py-24 text-center">
        <h1 className="mb-5 font-heading text-2xl font-semibold tracking-tight text-balance">
          {t(isMissing ? 'notes.missing' : 'notes.openFailed')}
        </h1>
        {isMissing ? (
          <Button size="lg" nativeButton={false} render={<Link to="/notes" />}>
            {t('notes.backToAll')}
          </Button>
        ) : (
          <Button size="lg" onClick={() => refetch()}>
            {t('common.retry')}
          </Button>
        )}
      </div>
    )
  }

  return (
    <div
      role="status"
      className="mx-auto max-w-3xl animate-in delay-300 duration-300 fill-mode-both fade-in-0"
    >
      <span className="sr-only">{t('common.loading')}</span>
      <Skeleton className="mt-12 h-96 rounded-2xl" />
    </div>
  )
}
