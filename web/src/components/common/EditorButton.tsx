import type { ComponentProps } from 'react'
import { Button } from '@/components/ui/button'
import { cn } from '@/lib/utils'

type Props = ComponentProps<typeof Button> & { label: string }

/** One icon in the tool row of a text editor. aria-pressed: the tool is on. */
export function EditorButton({ label, className, ...props }: Props) {
  return (
    <Button
      variant="ghost"
      size="icon-sm"
      title={label}
      aria-label={label}
      className={cn(
        'shrink-0 text-muted-foreground aria-pressed:bg-accent aria-pressed:text-accent-foreground max-md:size-9',
        className,
      )}
      // Keeps the selected text and, on phones, the keyboard
      onMouseDown={(event) => event.preventDefault()}
      {...props}
    />
  )
}
