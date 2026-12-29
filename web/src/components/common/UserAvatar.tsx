import { cn } from '@/lib/utils'

type Props = { name: string; className?: string }

// First letter of the name, until users can upload a picture
export function UserAvatar({ name, className }: Props) {
  return (
    <span
      aria-hidden="true"
      className={cn(
        'grid size-10 shrink-0 place-items-center rounded-full bg-accent font-heading font-semibold text-accent-foreground',
        className,
      )}
    >
      {Array.from(name)[0]}
    </span>
  )
}
