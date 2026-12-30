import { useEffect, useRef, useState, type ReactNode } from 'react'
import { ChevronLeft, ChevronRight } from 'lucide-react'
import { cn } from '@/lib/utils'

type Props = {
  /** The checked input is brought into view when this changes */
  value: string | null
  /** Number of children, to measure again when it changes */
  count: number
  children: ReactNode
}

/**
 * One row that scrolls sideways instead of wrapping. A side fades while there
 * is more to see there, and gets an arrow button for people with a mouse.
 */
export function ScrollRow({ value, count, children }: Props) {
  const rowRef = useRef<HTMLDivElement>(null)
  const [more, setMore] = useState({ start: false, end: false })

  function measure() {
    const row = rowRef.current
    if (!row) return
    // scrollLeft is negative in right-to-left pages
    const position = Math.abs(row.scrollLeft)
    const start = position > 1
    const end = position + row.clientWidth < row.scrollWidth - 1
    setMore((old) =>
      old.start === start && old.end === end ? old : { start, end },
    )
  }

  // The observer calls back once at the start, then on every width change. That
  // includes a closing dialog, which brings the page scrollbar back.
  useEffect(() => {
    const row = rowRef.current
    if (!row) return
    const chip = row.querySelector('input:checked')?.parentElement
    const observer = new ResizeObserver(() => {
      chip?.scrollIntoView({ block: 'nearest', inline: 'nearest' })
      measure()
    })
    observer.observe(row)
    // A renamed category makes its chip wider
    if (chip) observer.observe(chip)
    return () => observer.disconnect()
  }, [value, count])

  function scroll(side: 'start' | 'end') {
    const row = rowRef.current
    if (!row) return
    const isRtl = getComputedStyle(row).direction === 'rtl'
    const direction = (side === 'end') === isRtl ? -1 : 1
    const calm = matchMedia('(prefers-reduced-motion: reduce)').matches
    row.scrollBy({
      left: direction * row.clientWidth * 0.7,
      behavior: calm ? 'auto' : 'smooth',
    })
  }

  return (
    <div className="relative min-w-0 max-md:-ms-4 md:-ms-1">
      <div
        ref={rowRef}
        onScroll={measure}
        data-more-start={more.start || undefined}
        data-more-end={more.end || undefined}
        className="flex scroll-ps-12 scroll-pe-12 gap-2 overflow-x-auto py-1 ps-4 pe-1 [--fade:calc(100%-2rem)] [scrollbar-width:none] md:ps-1 md:[--fade:calc(100%-4rem)] ltr:data-more-end:mask-r-from-(--fade) ltr:data-more-start:mask-l-from-(--fade) rtl:data-more-end:mask-l-from-(--fade) rtl:data-more-start:mask-r-from-(--fade)"
      >
        {children}
      </div>
      {(['start', 'end'] as const).map((side) => {
        const Icon = side === 'start' ? ChevronLeft : ChevronRight
        return (
          // Only for a mouse: touch swipes, and the keyboard already moves
          // through the chips with the arrow keys
          <button
            key={side}
            type="button"
            tabIndex={-1}
            aria-hidden="true"
            onClick={() => scroll(side)}
            className={cn(
              'absolute top-1/2 grid size-8 -translate-y-1/2 cursor-pointer place-items-center rounded-full border bg-card shadow-sm hover:bg-muted max-md:hidden pointer-coarse:hidden',
              side === 'start' ? 'start-0' : 'end-0',
              !more[side] && 'hidden',
            )}
          >
            <Icon className="size-4 rtl:rotate-180" />
          </button>
        )
      })}
    </div>
  )
}
