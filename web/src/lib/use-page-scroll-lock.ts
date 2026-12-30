import { useLayoutEffect } from 'react'

/**
 * Stops the page from scrolling while the component is mounted. Base UI has its
 * own lock, but that keeps an empty strip where the scrollbar was. It does
 * nothing when the page is already locked, so this one has to run first.
 */
export function usePageScrollLock() {
  useLayoutEffect(() => {
    const html = document.documentElement
    const { body } = document
    const scrollbarWidth = window.innerWidth - html.clientWidth
    const { overflow } = html.style
    const { paddingInlineEnd } = body.style

    html.style.overflow = 'hidden'
    // In place of the scrollbar, so the page does not move
    if (scrollbarWidth > 0) {
      body.style.paddingInlineEnd = `${scrollbarWidth}px`
    }
    return () => {
      html.style.overflow = overflow
      body.style.paddingInlineEnd = paddingInlineEnd
    }
  }, [])
}
