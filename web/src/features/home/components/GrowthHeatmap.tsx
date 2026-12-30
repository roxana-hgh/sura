import { useTranslation } from 'react-i18next'
import { Panel } from '@/components/common/Panel'
import {
  Tooltip,
  TooltipContent,
  TooltipTrigger,
} from '@/components/ui/tooltip'
import { useKnowledge } from '@/features/knowledge/hooks/use-knowledge'
import { cn } from '@/lib/utils'
import { addedPerDay, type Day } from '../lib/activity'
import { KnowledgeSkeleton } from './KnowledgeSkeleton'

const weeks = 14
// Full class name, because Tailwind only finds classes written out in the code
const columns = 'grid grid-cols-14 gap-1'

// From nothing to a lot: one color that gets stronger
const shades = [
  'bg-muted',
  'bg-primary/30',
  'bg-primary/55',
  'bg-primary/80',
  'bg-primary',
]

/** 1, 2, 3 to 4, and 5 or more items each have their own shade */
function shadeOf(count: number) {
  if (count >= 5) return shades[4]
  return shades[Math.min(count, 3)]
}

/** The columns where a new month starts */
function monthStarts(days: Day[]) {
  return Array.from({ length: weeks }, (_, week) => week).filter(
    (week) =>
      week > 0 &&
      days[week * 7].date.getMonth() !== days[(week - 1) * 7].date.getMonth(),
  )
}

type Props = { className?: string }

/** New items per day. A column is seven days, and today is the last square. */
export function GrowthHeatmap({ className }: Props) {
  const { t, i18n } = useTranslation()
  const { items } = useKnowledge()
  const month = new Intl.DateTimeFormat(i18n.language, { month: 'short' })
  const longDay = new Intl.DateTimeFormat(i18n.language, {
    weekday: 'short',
    day: 'numeric',
    month: 'short',
  })

  function content() {
    if (!items) return <KnowledgeSkeleton rows={4} />

    const days = addedPerDay(items, weeks * 7)
    const total = days.reduce((sum, { count }) => sum + count, 0)
    const summary = t('home.growth.total', { count: total, weeks })

    return (
      <>
        <p className="text-sm text-muted-foreground">
          <span className="me-0.5 font-heading text-title font-semibold tracking-tight text-foreground">
            {total}
          </span>{' '}
          {summary}
        </p>
        {/* 98 squares are too much to listen to, so they are one picture */}
        <div
          role="img"
          aria-label={t('home.growth.label', {
            count: days.filter(({ count }) => count > 0).length,
            weeks,
          })}
          className="mt-auto w-full max-w-sm pt-4"
        >
          <div
            className={cn(columns, 'mb-1 h-4 text-xs text-muted-foreground')}
          >
            {monthStarts(days).map((week) => (
              <span
                key={week}
                className="row-start-1 whitespace-nowrap"
                style={{ gridColumnStart: week + 1 }}
              >
                {month.format(days[week * 7].date)}
              </span>
            ))}
          </div>
          <div className={cn(columns, 'grid-flow-col grid-rows-7')}>
            {days.map(({ date, count, isToday }) => (
              <Tooltip key={date.toDateString()}>
                <TooltipTrigger
                  render={<span />}
                  className={cn(
                    'aspect-square rounded-[0.25rem] transition-opacity hover:opacity-70',
                    shadeOf(count),
                    isToday &&
                      'ring-1 ring-foreground ring-offset-1 ring-offset-card',
                  )}
                />
                <TooltipContent>
                  {t('home.growth.day', { count, day: longDay.format(date) })}
                </TooltipContent>
              </Tooltip>
            ))}
          </div>
          <div className="mt-3 flex items-center justify-end gap-1 text-xs text-muted-foreground">
            <span className="me-1">{t('home.growth.less')}</span>
            {shades.map((shade) => (
              <span
                key={shade}
                className={cn('size-2.5 rounded-[0.1875rem]', shade)}
              />
            ))}
            <span className="ms-1">{t('home.growth.more')}</span>
          </div>
        </div>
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
