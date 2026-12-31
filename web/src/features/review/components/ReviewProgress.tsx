import { useId } from 'react'
import { useTranslation } from 'react-i18next'

type Props = { done: number; total: number }

export function ReviewProgress({ done, total }: Props) {
  const { t } = useTranslation()
  const labelId = useId()

  return (
    <div className="mb-3 flex items-center gap-3">
      <div
        role="progressbar"
        aria-labelledby={labelId}
        aria-valuemin={0}
        aria-valuemax={total}
        aria-valuenow={done}
        className="h-1.5 flex-1 overflow-hidden rounded-full bg-secondary"
      >
        <div
          style={{ width: `${(done / total) * 100}%` }}
          className="h-full rounded-full bg-primary transition-[width] duration-300 ease-fluid motion-reduce:transition-none"
        />
      </div>
      <p id={labelId} className="text-xs text-muted-foreground tabular-nums">
        {t('review.left', { count: total - done })}
      </p>
    </div>
  )
}
