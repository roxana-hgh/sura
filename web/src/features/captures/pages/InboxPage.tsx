import { useEffect, useRef, useState } from 'react'
import { Check, Info } from 'lucide-react'
import { useTranslation } from 'react-i18next'
import { PageHeader } from '@/components/common/PageHeader'
import { Button } from '@/components/ui/button'
import { Skeleton } from '@/components/ui/skeleton'
import type { ItemValues } from '@/features/knowledge/schemas/item.schema'
import { useCategories } from '@/features/knowledge/hooks/use-knowledge'
import { CaptureCard } from '../components/CaptureCard'
import { useCaptures, useDeleteCapture } from '../hooks/use-captures'
import { useSortCapture, type SortResult } from '../hooks/use-sort-capture'

/** How long each message stays. The second one is longer to read */
const messageMs: Record<SortResult, number> = { saved: 4000, gone: 10_000 }

export function InboxPage() {
  const { t } = useTranslation()
  const captures = useCaptures()
  const categories = useCategories()
  const sortCapture = useSortCapture()
  const { mutateAsync: deleteCapture } = useDeleteCapture()

  // One at a time: every suggestion uses some of the daily AI limit
  const [suggestingId, setSuggestingId] = useState<string | null>(null)
  const [result, setResult] = useState<SortResult | null>(null)
  const list = useRef<HTMLDivElement>(null)

  useEffect(() => {
    if (!result) return
    const timer = setTimeout(() => setResult(null), messageMs[result])
    return () => clearTimeout(timer)
  }, [result])

  async function sort(captureId: string, values: ItemValues) {
    setResult(null)
    setResult(await sortCapture(captureId, values))
  }

  function handleSorted() {
    setSuggestingId(null)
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
                  onSort={(values) => sort(capture.id, values)}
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
      {/* Floats under the header, so it is visible anywhere in a long list. Stays
          in the page, so screen readers announce the change */}
      <div className="pointer-events-none sticky top-16 z-20 flex h-0 justify-center [main:has([data-install-card])_&]:top-38">
        <p
          role="status"
          className="flex h-fit max-w-sm animate-in items-center gap-2 rounded-2xl bg-popover px-4 py-2.5 text-sm text-popover-foreground shadow-float duration-300 ease-fluid fade-in-0 slide-in-from-top-4 empty:hidden motion-reduce:slide-in-from-top-0 [&_svg]:size-4 [&_svg]:shrink-0 [&_svg]:text-accent-foreground"
        >
          {result === 'saved' && (
            <>
              <Check aria-hidden="true" />
              {t('capture.saved')}
            </>
          )}
          {result === 'gone' && (
            <>
              <Info aria-hidden="true" />
              {t('inbox.gone')}
            </>
          )}
        </p>
      </div>
      <PageHeader
        title={t('pages.inbox.title')}
        description={t('pages.inbox.description')}
      />
      <div ref={list} tabIndex={-1} className="mt-3 outline-none md:mt-5">
        {content()}
      </div>
    </>
  )
}
