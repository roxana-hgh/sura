import { useTranslation } from 'react-i18next'
import { Spinner } from '@/components/ui/spinner'
import { cn } from '@/lib/utils'

/** While Sura works on an answer, which can take some seconds */
export function SuraWaiting({
  text,
  className,
}: {
  /** What Sura is doing. By default only that it is thinking */
  text?: string
  className?: string
}) {
  const { t } = useTranslation()
  return (
    <div role="status" className={cn('px-3 py-3', className)}>
      <p className="flex items-center gap-1.5 text-xs font-medium">
        <Spinner className="size-3.5 shrink-0 text-accent-foreground" />
        {text ?? t('fill.pending')}
      </p>
      <p className="mt-0.5 ps-5 text-xs text-muted-foreground">
        {t('fill.wait')}
      </p>
      <WaitingLines className="mt-3" />
    </div>
  )
}

/** The place of the text that is coming */
export function WaitingLines({ className }: { className?: string }) {
  return (
    <div
      aria-hidden="true"
      className={cn(
        'animate-pulse space-y-2 *:h-3 *:rounded-full *:bg-muted motion-reduce:animate-none',
        className,
      )}
    >
      <div className="w-full" />
      <div className="w-4/5" />
      <div className="w-3/5" />
    </div>
  )
}
