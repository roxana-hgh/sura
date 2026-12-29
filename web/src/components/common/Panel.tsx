import { useId, type ReactNode } from 'react'
import { cn } from '@/lib/utils'

type Props = {
  title: string
  action?: ReactNode
  className?: string
  children: ReactNode
}

// White card with a heading, for sections inside a page
export function Panel({ title, action, className, children }: Props) {
  const titleId = useId()

  return (
    <section
      aria-labelledby={titleId}
      className={cn('min-w-0 rounded-2xl bg-card p-4.5', className)}
    >
      <div className="mb-2 flex items-center justify-between gap-3">
        <h2
          id={titleId}
          className="font-heading text-section font-semibold tracking-tight"
        >
          {title}
        </h2>
        {action}
      </div>
      {children}
    </section>
  )
}
