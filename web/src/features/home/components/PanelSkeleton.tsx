import { useTranslation } from 'react-i18next'
import { Skeleton } from '@/components/ui/skeleton'

type Props = {
  /** How many gray rows hold the place */
  rows: number
}

/** Inside a Home panel, until its data is there */
export function PanelSkeleton({ rows }: Props) {
  const { t } = useTranslation()

  // Keeps its place at once, but is only visible when loading is slow
  return (
    <div
      role="status"
      className="animate-in space-y-2 delay-300 duration-300 fill-mode-both fade-in-0"
    >
      <span className="sr-only">{t('common.loading')}</span>
      {Array.from({ length: rows }, (_, key) => (
        <Skeleton key={key} className="h-11 rounded-xl" />
      ))}
    </div>
  )
}
