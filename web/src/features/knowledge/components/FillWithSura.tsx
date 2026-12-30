import { Sparkles } from 'lucide-react'
import { useTranslation } from 'react-i18next'
import { Button } from '@/components/ui/button'
import type { useFillWithSura } from '../hooks/use-fill-with-sura'
import { suggestionErrorKey } from '../lib/suggestion-error'

type Props = {
  request: ReturnType<typeof useFillWithSura>
  onClick: () => void
}

/** The button that lets the AI fill the item form, and how that went */
export function FillWithSura({ request, onClick }: Props) {
  const { t } = useTranslation()
  const { isPending, isSuccess, error, data: filled } = request

  return (
    <div className="-mt-2 flex flex-col items-start gap-1.5">
      <Button
        variant="secondary"
        className="text-xs md:h-8"
        disabled={isPending}
        // Keeps the keyboard focus here while waiting
        focusableWhenDisabled
        onClick={onClick}
      >
        <Sparkles
          aria-hidden="true"
          data-icon="inline-start"
          className={
            isPending
              ? 'animate-pulse text-accent-foreground motion-reduce:animate-none'
              : 'text-accent-foreground'
          }
        />
        {isPending ? t('knowledge.fill.pending') : t('knowledge.fill.button')}
      </Button>
      {/* Both stay in the page, so screen readers announce the change */}
      <p
        role="status"
        className="px-3.5 text-xs text-muted-foreground empty:hidden md:px-4"
      >
        {isPending && t('knowledge.fill.wait')}
        {isSuccess &&
          t(filled ? 'knowledge.fill.done' : 'knowledge.fill.nothingEmpty')}
      </p>
      <p
        role="alert"
        className="px-3.5 text-xs text-destructive empty:hidden md:px-4"
      >
        {error && t(suggestionErrorKey(error))}
      </p>
    </div>
  )
}
