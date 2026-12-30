import { useTranslation } from 'react-i18next'
import { Button } from '@/components/ui/button'
import { Skeleton } from '@/components/ui/skeleton'

type Props = {
  isError: boolean
  onRetry: () => void
  /** How many gray rows hold the place */
  rows?: number
}

/** Inside a Home panel, as long as the knowledge is not there */
export function KnowledgeStatus({ isError, onRetry, rows = 5 }: Props) {
  const { t } = useTranslation()

  if (isError) {
    return (
      <div role="alert" className="py-2 text-sm text-muted-foreground">
        <p className="mb-3">{t('knowledge.loadFailed')}</p>
        <Button onClick={onRetry}>{t('common.retry')}</Button>
      </div>
    )
  }

  // Keeps its place at once, but is only visible when loading is slow
  return (
    <div
      role="status"
      className="animate-in space-y-2 delay-300 duration-300 fill-mode-both fade-in-0"
    >
      <span className="sr-only">{t('knowledge.loading')}</span>
      {Array.from({ length: rows }, (_, key) => (
        <Skeleton key={key} className="h-11 rounded-xl" />
      ))}
    </div>
  )
}
