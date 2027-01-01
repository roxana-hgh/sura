import { lazy, Suspense } from 'react'
import { posToDOMRect, type Editor } from '@tiptap/react'
import { SuraWaiting } from '@/components/common/SuraWaiting'
import { Popover, PopoverContent } from '@/components/ui/popover'
import { useKnowledgeActions } from '@/features/knowledge/hooks/use-knowledge'
import { useIsMobile } from '@/hooks/use-mobile'

// Not needed until the user asks: it brings the item form with it
const SuggestionCard = lazy(() =>
  import('@/features/knowledge/components/SuggestionCard').then((module) => ({
    default: module.SuggestionCard,
  })),
)

/** The selected words that Sura is asked about, where they are, and their sentence */
export type SuraRequest = {
  term: string
  from: number
  to: number
  context: string | null
}

type Props = {
  editor: Editor
  request: SuraRequest | null
  /** After the item is saved in My Knowledge, before the card closes */
  onCreated: (itemId: string, request: SuraRequest) => void
  onClose: () => void
}

/** The Edit form of the card opens in a sheet, outside of this popover */
function isInSheet(event: Event | undefined) {
  const target =
    (event instanceof FocusEvent && event.relatedTarget) || event?.target
  return (
    target instanceof Element &&
    target.closest(
      '[data-slot="sheet-content"], [data-slot="sheet-overlay"]',
    ) !== null
  )
}

/**
 * Sura's card in a small popover at the selected words of a note: their
 * meaning and examples, to save in My Knowledge or to discard. Discarding is
 * also how the user only asks what they mean.
 */
export function SuraPopover({ editor, request, onCreated, onClose }: Props) {
  const isMobile = useIsMobile()
  const { addItem } = useKnowledgeActions()

  return (
    <Popover
      open={request !== null}
      onOpenChange={(open, details) => {
        if (open || isInSheet(details.event)) return
        onClose()
      }}
    >
      {request && (
        <PopoverContent
          // Read again on scroll, so it stays at the words
          anchor={{
            getBoundingClientRect: () =>
              posToDOMRect(editor.view, request.from, request.to),
          }}
          side="bottom"
          align="start"
          sideOffset={8}
          // Phones: clear of the toolbar at the bottom
          collisionPadding={{
            top: 64,
            bottom: isMobile ? 64 : 12,
            left: 12,
            right: 12,
          }}
          className="w-[min(19rem,calc(100vw-1.5rem))] gap-0 bg-transparent p-0 shadow-none ring-0"
        >
          <Suspense
            fallback={
              <SuraWaiting className="rounded-2xl bg-card shadow-float ring-1 ring-primary/25 dark:ring-primary/60" />
            }
          >
            <SuggestionCard
              // Other words start a new card
              key={request.term}
              term={request.term}
              context={request.context ?? undefined}
              compact
              onCreate={async (values) => {
                onCreated(await addItem(values), request)
              }}
              onDiscard={onClose}
              onSaved={onClose}
            />
          </Suspense>
        </PopoverContent>
      )}
    </Popover>
  )
}
