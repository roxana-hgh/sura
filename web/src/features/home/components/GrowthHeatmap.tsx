import { useTranslation } from 'react-i18next'
import { Panel } from '@/components/common/Panel'
import { Button } from '@/components/ui/button'
import {
  Tooltip,
  TooltipContent,
  TooltipTrigger,
} from '@/components/ui/tooltip'
import { cn } from '@/lib/utils'
import { useActivity } from '../hooks/use-activity'
import { activityPerDay, isActive, type Day } from '../lib/activity'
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

/**
 * 1, 2, 3 to 4, and 5 or more each have their own shade. All reviews of a day
 * count as one: a session has many cards, and would hide the new items.
 */
function shadeOf({ added, reviewed }: Day) {
  const count = added + (reviewed > 0 ? 1 : 0)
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

/** New items, grammar topics and reviews per day. A column is seven days, and today is the last square. */
export function GrowthHeatmap({ className }: Props) {
  const { t, i18n } = useTranslation()
  const { activity, isError, retry } = useActivity()
  const month = new Intl.DateTimeFormat(i18n.language, { month: 'short' })
  const longDay = new Intl.DateTimeFormat(i18n.language, {
    weekday: 'short',
    day: 'numeric',
    month: 'short',
  })

  function content() {
    if (isError) {
      // Grammar or reviews: without knowledge, Home does not show this panel
      return (
        <div role="alert">
          <p className="mb-3 text-sm text-muted-foreground">
            {t('home.growth.loadFailed')}
          </p>
          <Button onClick={retry}>{t('common.retry')}</Button>
        </div>
      )
    }
    if (!activity) return <KnowledgeSkeleton rows={4} />

    const days = activityPerDay(activity, weeks * 7)
    const total = days.reduce((sum, { added }) => sum + added, 0)
    const summary = t('home.growth.total', { weeks })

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
            count: days.filter(isActive).length,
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
            {days.map((day) => (
              <Tooltip key={day.date.toDateString()}>
                <TooltipTrigger
                  render={<span />}
                  className={cn(
                    'aspect-square rounded-[0.25rem] transition-opacity hover:opacity-70',
                    shadeOf(day),
                    day.isToday &&
                      'ring-1 ring-foreground ring-offset-1 ring-offset-card',
                  )}
                />
                <TooltipContent>
                  {t('home.growth.day', {
                    day: longDay.format(day.date),
                    added: day.added,
                    reviewed: day.reviewed,
                  })}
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
