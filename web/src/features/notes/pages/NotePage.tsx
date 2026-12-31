import { useTranslation } from 'react-i18next'
import { Link, useParams } from 'react-router'
import { Button } from '@/components/ui/button'
import { Skeleton } from '@/components/ui/skeleton'
import { isMissing } from '@/lib/api'
import { NoteEditor } from '../components/NoteEditor'
import { useNote } from '../hooks/use-note'

export function NotePage() {
  const { t } = useTranslation()
  const { noteId = '' } = useParams()
  const { data, error, refetch } = useNote(noteId)

  // The key starts a new editor when another note opens
  if (data) return <NoteEditor key={noteId} {...data} />

  if (error) {
    const missing = isMissing(error)
    return (
      <div role="alert" className="px-5 py-24 text-center">
        <h1 className="mb-5 font-heading text-2xl font-semibold tracking-tight text-balance">
          {t(missing ? 'notes.missing' : 'notes.openFailed')}
        </h1>
        {/* On phones the top bar is hidden here, so a way back is always shown */}
        <div className="flex flex-wrap justify-center gap-2">
          {!missing && (
            <Button size="lg" onClick={() => refetch()}>
              {t('common.retry')}
            </Button>
          )}
          <Button
            size="lg"
            variant={missing ? 'default' : 'outline'}
            nativeButton={false}
            render={<Link to="/notes" />}
          >
            {t('notes.backToAll')}
          </Button>
        </div>
      </div>
    )
  }

  return (
    <div
      role="status"
      className="mx-auto max-w-3xl animate-in delay-300 duration-300 fill-mode-both fade-in-0"
    >
      <span className="sr-only">{t('common.loading')}</span>
      <Skeleton className="mx-4 mt-16 h-96 rounded-2xl md:mx-0 md:mt-12" />
    </div>
  )
}
