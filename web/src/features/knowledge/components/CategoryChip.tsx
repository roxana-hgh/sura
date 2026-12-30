import type { ComponentProps } from 'react'
import { cn } from '@/lib/utils'
import {
  categoryColorClasses,
  type CategoryColor,
} from '../lib/category-colors'

type Props = Omit<ComponentProps<'input'>, 'type' | 'color'> & {
  /** radio: one choice. checkbox: any number of choices */
  type: 'radio' | 'checkbox'
  label: string
  color?: CategoryColor
  count?: number
  /** Lower, for the chips inside a form */
  compact?: boolean
}

/**
 * A radio button or checkbox that looks like a chip. after: makes the
 * touch area 8px higher than it looks.
 */
export function CategoryChip({
  type,
  label,
  color,
  count,
  compact = false,
  ...props
}: Props) {
  return (
    <label
      className={cn(
        'relative flex h-8 max-w-60 shrink-0 cursor-pointer items-center gap-1.5 rounded-full border bg-card px-3 text-xs font-medium select-none after:absolute after:inset-x-0 after:-inset-y-1 hover:bg-muted has-checked:border-foreground has-checked:bg-foreground has-checked:text-background has-focus-visible:ring-2 has-focus-visible:ring-ring has-focus-visible:ring-offset-2 has-focus-visible:ring-offset-background',
        compact ? 'md:h-7 md:px-2.5' : 'md:h-9 md:gap-2 md:px-4 md:text-sm',
      )}
    >
      <input type={type} className="sr-only" {...props} />
      {color && (
        <span
          aria-hidden="true"
          className={cn(
            'shrink-0 rounded-full',
            compact ? 'size-2' : 'size-2.5',
            categoryColorClasses[color].dot,
          )}
        />
      )}
      <span dir="auto" className="truncate">
        {label}
      </span>
      {count !== undefined && (
        <span className="text-xs tabular-nums opacity-70">{count}</span>
      )}
    </label>
  )
}
