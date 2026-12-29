import type { ReactNode } from 'react'
import { cn } from '@/lib/utils'

type Props = {
  title: string
  description: string
  /** Main button of the page, at the end of the row */
  action?: ReactNode
}

export function PageHeader({ title, description, action }: Props) {
  return (
    <header className="flex items-center justify-between gap-4">
      <div className="min-w-0">
        <h1 className="font-heading text-2xl font-bold tracking-tight">
          {title}
        </h1>
        {/* Next to a button there is no room for it on phones */}
        <p
          className={cn(
            'mt-0.5 text-sm text-muted-foreground',
            action && 'max-md:hidden',
          )}
        >
          {description}
        </p>
      </div>
      {action}
    </header>
  )
}
