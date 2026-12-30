import { useTranslation } from 'react-i18next'
import { Panel } from '@/components/common/Panel'
import {
  Tooltip,
  TooltipContent,
  TooltipTrigger,
} from '@/components/ui/tooltip'
import { useKnowledge } from '@/features/knowledge/hooks/use-knowledge'
import { cn } from '@/lib/utils'
import { addedPerDay } from '../lib/activity'
import { KnowledgeStatus } from './KnowledgeStatus'

const days = 14

type Props = { className?: string }

/** New items per day, with today as the only burgundy column */
export function GrowthChart({ className }: Props) {
  const { t, i18n } = useTranslation()
  const { items, isError, retry } = useKnowledge()
  const shortDay = new Intl.DateTimeFormat(i18n.language, { weekday: 'narrow' })
  const longDay = new Intl.DateTimeFormat(i18n.language, {
    weekday: 'short',
    day: 'numeric',
    month: 'short',
  })

  function content() {
    if (!items) {
      return <KnowledgeStatus rows={3} isError={isError} onRetry={retry} />
    }
    const chart = addedPerDay(items, days)
    const total = chart.reduce((sum, { count }) => sum + count, 0)
    const highest = Math.max(...chart.map(({ count }) => count))
    // Its number is always visible and gives the other columns their scale
    const labelled = chart.findLastIndex(({ count }) => count === highest)

    return (
      <>
        <p className="text-sm text-muted-foreground">
          <span className="me-1 font-heading text-title font-semibold tracking-tight text-foreground tabular-nums">
            {total}
          </span>{' '}
          {t('home.growth.total', { count: total, days })}
        </p>
        <ol className="-mx-1 mt-3 flex min-h-32 flex-1">
          {chart.map(({ date, count, isToday }, index) => {
            const label = t('home.growth.day', {
              count,
              day: longDay.format(date),
            })
            return (
              <Tooltip key={date.toDateString()}>
                {/* The whole height reacts to the pointer, not only the column */}
                <TooltipTrigger
                  render={<li />}
                  className="group flex min-w-0 flex-1 flex-col items-center px-1 text-xs"
                >
                  <span className="sr-only">{label}</span>
                  <span
                    aria-hidden="true"
                    className="flex w-full flex-1 flex-col items-center justify-end border-b pt-5"
                  >
                    <span
                      className={cn(
                        'relative w-full max-w-6 rounded-t-sm transition-opacity group-hover:opacity-75',
                        isToday ? 'bg-primary' : 'bg-muted-foreground/40',
                      )}
                      style={{
                        height: count ? `${(count / highest) * 100}%` : 0,
                      }}
                    >
                      {count > 0 && index === labelled && (
                        <span className="absolute inset-x-0 bottom-full pb-0.5 text-center font-medium text-foreground tabular-nums">
                          {count}
                        </span>
                      )}
                    </span>
                  </span>
                  <span
                    aria-hidden="true"
                    className={cn(
                      'pt-1.5 text-muted-foreground',
                      isToday && 'font-semibold text-accent-foreground',
                    )}
                  >
                    {shortDay.format(date)}
                  </span>
                </TooltipTrigger>
                <TooltipContent>{label}</TooltipContent>
              </Tooltip>
            )
          })}
        </ol>
      </>
    )
  }

  return (
    <Panel
      title={t('home.growth.title')}
      className={cn('flex flex-col', className)}
    >
      {content()}
    </Panel>
  )
}
