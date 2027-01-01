import type { ReactNode } from 'react'
import {
  BookOpen,
  Flame,
  GraduationCap,
  Inbox,
  type LucideIcon,
} from 'lucide-react'
import { useTranslation } from 'react-i18next'
import { Link } from 'react-router'
import { useCurrentUser } from '@/features/auth/hooks/use-current-user'
import { useCaptures } from '@/features/captures/hooks/use-captures'
import { useKnowledge } from '@/features/knowledge/hooks/use-knowledge'
import { cefrLevels } from '@/lib/profile-options'
import { cn } from '@/lib/utils'
import { useActivity } from '../hooks/use-activity'
import { activityPerDay, countStreak, isActive } from '../lib/activity'

const week = 7

type Props = { className?: string }

/** Four numbers of the same size. `className` is for each of the four. */
export function StatTiles({ className }: Props) {
  const { t, i18n } = useTranslation()
  const { level } = useCurrentUser()
  const { items, isError } = useKnowledge()
  const { activity, isError: activityFailed } = useActivity()
  const { data: captures, isError: inboxFailed } = useCaptures()

  const longDay = new Intl.DateTimeFormat(i18n.language, { weekday: 'long' })
  const shortDate = new Intl.DateTimeFormat(i18n.language, {
    day: 'numeric',
    month: 'short',
  })
  const newItems = activityPerDay(
    { added: items ?? [], reviewDays: [] },
    week,
  ).reduce((sum, { added }) => sum + added, 0)
  const streak = activity ? countStreak(activity) : 0
  // Nothing while loading, a dash when it failed
  const missing = isError ? '–' : undefined
  // The newest is first
  const oldest = captures?.at(-1)

  return (
    <>
      <Tile
        className={className}
        to="/knowledge"
        icon={BookOpen}
        label={t('home.stats.saved')}
        value={items?.length ?? missing}
        unit={t('home.stats.items', { count: items?.length ?? 0 })}
      >
        {items && t('home.stats.lastDays', { count: newItems, days: week })}
      </Tile>
      <Tile
        className={className}
        icon={Flame}
        label={t('home.stats.streak')}
        value={activity ? streak : activityFailed ? '–' : undefined}
        unit={t('home.stats.days', { count: streak })}
      >
        {activity && (
          <ol className="flex gap-1">
            {activityPerDay(activity, week).map((day) => (
              <li
                key={day.date.toDateString()}
                className={cn(segment, isActive(day) && 'bg-primary')}
              >
                <span className="sr-only">
                  {t(
                    isActive(day) ? 'home.stats.active' : 'home.stats.inactive',
                    {
                      day: longDay.format(day.date),
                    },
                  )}
                </span>
              </li>
            ))}
          </ol>
        )}
      </Tile>
      <Tile
        className={className}
        to="/settings"
        icon={GraduationCap}
        label={t('home.stats.level')}
        value={level ?? '–'}
        unit={level ? t(`levels.${level}`) : t('home.stats.setLevel')}
      >
        {/* One step per CEFR level, A1 to C2 */}
        <span aria-hidden="true" className="flex gap-1">
          {cefrLevels.map((step, index) => (
            <span
              key={step}
              className={cn(
                segment,
                level && index <= cefrLevels.indexOf(level) && 'bg-primary',
              )}
            />
          ))}
        </span>
      </Tile>
      <Tile
        className={className}
        to="/inbox"
        icon={Inbox}
        label={t('home.stats.inbox')}
        value={captures?.length ?? (inboxFailed ? '–' : undefined)}
        unit={t('home.stats.texts', { count: captures?.length ?? 0 })}
      >
        {captures &&
          (oldest
            ? t('home.stats.oldest', {
                date: shortDate.format(new Date(oldest.createdAt)),
              })
            : t('home.stats.inboxEmpty'))}
      </Tile>
    </>
  )
}

const segment = 'h-1.5 flex-1 rounded-full bg-secondary'

type TileProps = {
  className?: string
  /** Makes the whole tile a link */
  to?: string
  icon: LucideIcon
  label: string
  /** Not there yet: the tile keeps its size and shows no number */
  value: number | string | undefined
  unit: string
  children: ReactNode
}

function Tile({
  className,
  to,
  icon: Icon,
  label,
  value,
  unit,
  children,
}: TileProps) {
  const content = (
    <>
      <span className="flex items-center justify-between gap-2 text-sm font-medium text-muted-foreground">
        {label}
        <Icon aria-hidden="true" className="size-4 shrink-0" />
      </span>
      <span
        className={cn(
          'mt-3 flex flex-wrap items-baseline gap-x-1.5 text-sm text-muted-foreground',
          value === undefined && 'invisible',
        )}
      >
        <span className="font-heading text-title font-semibold tracking-tight text-foreground">
          {value ?? 0}
        </span>
        {unit}
      </span>
      <div className="mt-auto flex min-h-7 flex-col justify-end pt-2 text-xs text-muted-foreground">
        {children}
      </div>
    </>
  )
  const box = 'flex min-w-0 flex-col rounded-2xl bg-card p-4.5'

  if (!to) return <div className={cn(box, className)}>{content}</div>
  return (
    <Link
      to={to}
      className={cn(
        box,
        'transition-[box-shadow,scale] duration-200 ease-fluid outline-none hover:shadow-float focus-visible:ring-2 focus-visible:ring-ring active:scale-[0.98] motion-reduce:transition-none motion-reduce:active:scale-100',
        className,
      )}
    >
      {content}
    </Link>
  )
}
