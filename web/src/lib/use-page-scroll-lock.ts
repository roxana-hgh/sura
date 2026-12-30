import { useLayoutEffect } from 'react'

// A dialog can open on top of a side panel, and both can close in any order.
// The first one locks the page, the last one unlocks it.
let locks = 0

function lock() {
  if (locks++ > 0) return
  const scrollbarWidth =
    window.innerWidth - document.documentElement.clientWidth
  document.documentElement.style.overflow = 'hidden'
  // In place of the scrollbar, so the page does not move
  if (scrollbarWidth > 0) {
    document.body.style.paddingInlineEnd = `${scrollbarWidth}px`
  }
}

function unlock() {
  if (--locks > 0) return
  document.documentElement.style.overflow = ''
  document.body.style.paddingInlineEnd = ''
}

/**
 * Stops the page from scrolling while the component is mounted. Base UI has its
 * own lock, but that keeps an empty strip where the scrollbar was. It does
 * nothing when the page is already locked, so this one has to run first.
 */
export function usePageScrollLock() {
  useLayoutEffect(() => {
    lock()
    return unlock
  }, [])
}
