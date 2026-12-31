import type { ReactNode } from 'react'
import sura from '@/assets/mascot/sura-welcome.webp'
import { focusOnMount } from '../lib/focus-on-mount'

type Props = {
  title: string
  description?: string
  /** For a message that replaces the card */
  takesFocus?: boolean
  /** Results and buttons */
  children?: ReactNode
}

/** Sura with a short message: before a session, after it, and with nothing due */
export function ReviewMessage({
  title,
  description,
  takesFocus,
  children,
}: Props) {
  return (
    <section className="flex flex-col items-center rounded-2xl bg-card px-4.5 py-8 text-center">
      <img src={sura} alt="" className="mb-4 h-36 w-auto" />
      <h2
        ref={takesFocus ? focusOnMount : undefined}
        tabIndex={takesFocus ? -1 : undefined}
        className="outline-none font-heading text-heading font-semibold tracking-tight text-balance"
      >
        {title}
      </h2>
      {description && (
        <p className="mt-1 max-w-sm text-sm text-pretty text-muted-foreground">
          {description}
        </p>
      )}
      {children}
    </section>
  )
}
