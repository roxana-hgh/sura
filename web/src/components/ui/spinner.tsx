import { Loader2Icon } from 'lucide-react'
import { cn } from 'cn'

/** Decorative: the text next to it, or aria-busy, says what is going on */
function Spinner({ className, ...props }: React.ComponentProps<'svg'>) {
  return (
    <Loader2Icon
      data-slot="spinner"
      aria-hidden="true"
      className={cn('animate-spin', className)}
      {...props}
    />
  )
}

export { Spinner }
