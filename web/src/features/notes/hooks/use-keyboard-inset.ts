import { useEffect, useState } from 'react'

/**
 * How much of the bottom of the screen the on-screen keyboard covers, in px.
 * A fixed bar stays under the keyboard on phones (above all on iPhone), so it
 * moves up by this much. Without a keyboard it is 0.
 */
export function useKeyboardInset() {
  const [inset, setInset] = useState(0)

  useEffect(() => {
    const viewport = window.visualViewport
    if (!viewport) return

    // The visible part of the page, and how far it is scrolled inside the page
    const update = () =>
      setInset(
        Math.max(
          0,
          Math.round(window.innerHeight - viewport.height - viewport.offsetTop),
        ),
      )

    update()
    viewport.addEventListener('resize', update)
    viewport.addEventListener('scroll', update)
    return () => {
      viewport.removeEventListener('resize', update)
      viewport.removeEventListener('scroll', update)
    }
  }, [])

  return inset
}
