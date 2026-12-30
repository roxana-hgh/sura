import { useEffect, useRef, useState } from 'react'
import { useTranslation } from 'react-i18next'
import { PageHeader } from '@/components/common/PageHeader'
import { Button } from '@/components/ui/button'
import { Skeleton } from '@/components/ui/skeleton'
import { useCategories } from '@/features/knowledge/hooks/use-knowledge'
import { CaptureCard } from '../components/CaptureCard'
import { useCaptures, useDeleteCapture } from '../hooks/use-captures'
import { useSortCapture } from '../hooks/use-sort-capture'

/** How long "Saved" stays */
const savedMessageMs = 4000

export function InboxPage() {
  const { t } = useTranslation()
  const captures = useCaptures()
  const categories = useCategories()
  const sortCapture = useSortCapture()
  const { mutateAsync: deleteCapture } = useDeleteCapture()

  // One at a time: every suggestion uses some of the daily AI limit
  const [suggestingId, setSuggestingId] = useState<string | null>(null)
  const [isSaved, setIsSaved] = useState(false)
  const list = useRef<HTMLDivElement>(null)

  useEffect(() => {
    if (!isSaved) return
    const timer = setTimeout(() => setIsSaved(false), savedMessageMs)
    return () => clearTimeout(timer)
  }, [isSaved])

  function handleSorted() {
    setSuggestingId(null)
    setIsSaved(true)
    // The button that had the focus is gone with its card
    list.current?.focus()
  }

  function content() {
    if (captures.data && categories.data) {
      return (
        <>
          <ul className="grid gap-3 empty:hidden">
            {captures.data.map((capture) => (
              <li key={capture.id} className="min-w-0">
                <CaptureCard
                  capture={capture}
                  categories={categories.data}
                  isSuggesting={suggestingId === capture.id}
                  onSuggest={(open) =>
                    setSuggestingId(open ? capture.id : null)
                  }
                  onSort={(values) => sortCapture(capture.id, values)}
                  onSorted={handleSorted}
                  onDelete={() => deleteCapture(capture.id)}
                />
              </li>
            ))}
          </ul>
          <p
            role="status"
            className="py-12 text-center text-sm text-muted-foreground empty:hidden"
          >
            {captures.data.length === 0 && t('inbox.empty')}
          </p>
        </>
      )
    }
    if (captures.isError || categories.isError) {
      return (
        <div role="alert" className="py-12 text-center">
          <p className="mb-4 text-sm text-muted-foreground">
            {t('inbox.loadFailed')}
          </p>
          <Button
            onClick={() => {
              void captures.refetch()
              void categories.refetch()
            }}
          >
            {t('common.retry')}
          </Button>
        </div>
      )
    }
    // Appears only when loading is slow, so a fast answer does not flicker
    return (
      <div
        role="status"
        className="grid animate-in gap-3 delay-300 duration-300 fill-mode-both fade-in-0"
      >
        <span className="sr-only">{t('common.loading')}</span>
        {[1, 2, 3].map((key) => (
          <Skeleton key={key} className="h-24 rounded-2xl" />
        ))}
      </div>
    )
  }

  return (
    <>
      <PageHeader
        title={t('pages.inbox.title')}
        description={t('pages.inbox.description')}
      />
      {/* Stays in the page, so screen readers announce the change */}
      <p
        role="status"
        className="mt-3 text-sm text-muted-foreground empty:hidden"
      >
        {isSaved && t('capture.saved')}
      </p>
      <div ref={list} tabIndex={-1} className="mt-3 outline-none md:mt-5">
        {content()}
      </div>
    </>
  )
}
