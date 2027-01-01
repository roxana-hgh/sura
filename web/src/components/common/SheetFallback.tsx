import { useTranslation } from 'react-i18next'
import { Spinner } from '@/components/ui/spinner'

/** The place of a side panel while its code loads, the first time it opens */
export function SheetFallback() {
  const { t } = useTranslation()
  return (
    <div
      role="status"
      // Only visible when loading is slow
      className="fixed inset-y-0 end-0 z-50 grid w-full animate-in place-items-center border-s bg-popover delay-150 duration-200 fill-mode-both fade-in-0 sm:max-w-md"
    >
      <span className="sr-only">{t('common.loading')}</span>
      <Spinner className="size-5 text-accent-foreground" />
    </div>
  )
}
