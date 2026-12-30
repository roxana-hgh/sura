import { useTranslation } from 'react-i18next'
import { Link } from 'react-router'
import { UserAvatar } from '@/components/common/UserAvatar'
import { useCurrentUser } from '@/features/auth/hooks/use-current-user'
import { cefrLevels } from '@/lib/profile-options'
import { cn } from '@/lib/utils'
import { profile } from '@/mocks/user'

type Props = { className?: string }

// Days in a row up to today. A day that is not over yet never breaks it.
function countStreak(activity: boolean[]) {
  const days = activity.at(-1) ? activity : activity.slice(0, -1)
  return days.length - 1 - days.lastIndexOf(false)
}

function lastSevenDays(activity: boolean[]) {
  return activity.slice(-7).map((active, index, week) => {
    const date = new Date()
    date.setDate(date.getDate() - (week.length - 1 - index))
    return { date, active, isToday: index === week.length - 1 }
  })
}

export function ProfileCard({ className }: Props) {
  const { t, i18n } = useTranslation()
  const { name, level } = useCurrentUser()
  const language = new Intl.DisplayNames([i18n.language], {
    type: 'language',
  }).of(profile.targetLanguage)
  const shortDay = new Intl.DateTimeFormat(i18n.language, { weekday: 'narrow' })
  const longDay = new Intl.DateTimeFormat(i18n.language, { weekday: 'long' })
  const streak = countStreak(profile.activity)
  // -1 without a level, so no step is filled
  const levelIndex = level ? cefrLevels.indexOf(level) : -1

  return (
    <section
      aria-label={t('home.profile.label')}
      className={cn('@container min-w-0', className)}
    >
      <div className="flex h-full flex-col justify-between gap-4 rounded-2xl bg-card p-4.5 @lg:flex-row @lg:items-center @lg:gap-8">
        <div className="min-w-0 @lg:flex-1">
          <div className="flex items-center gap-3">
            <UserAvatar name={name} />
            <div className="min-w-0">
              <p className="truncate font-heading text-section font-semibold tracking-tight">
                {name}
              </p>
              <p className="truncate text-xs text-muted-foreground">
                {t('home.profile.learning', { language })}
              </p>
            </div>
          </div>

          <div className="mt-4">
            <p className="flex items-baseline justify-between gap-2 text-xs">
              <span className="text-muted-foreground">
                {t('home.profile.level')}
              </span>
              {level ? (
                <span className="font-semibold">
                  {level} {t(`levels.${level}`)}
                </span>
              ) : (
                <Link
                  to="/settings"
                  className="relative rounded-full font-semibold text-accent-foreground underline-offset-4 outline-none after:absolute after:-inset-2 hover:underline focus-visible:ring-2 focus-visible:ring-ring"
                >
                  {t('home.profile.setLevel')}
                </Link>
              )}
            </p>
            {/* One step per CEFR level, A1 to C2 */}
            <div aria-hidden="true" className="mt-1.5 flex gap-1">
              {cefrLevels.map((step, index) => (
                <span
                  key={step}
                  className={cn(
                    'h-1 flex-1 rounded-full',
                    index <= levelIndex ? 'bg-primary' : 'bg-secondary',
                  )}
                />
              ))}
            </div>
          </div>
        </div>

        <div className="@lg:flex-1">
          <p className="text-sm text-muted-foreground">
            <span className="font-heading text-heading font-semibold tracking-tight text-foreground tabular-nums">
              {streak}
            </span>{' '}
            {t('home.profile.streak', { count: streak })}
          </p>
          {/* Only today is solid, so the eye lands there first */}
          <ol className="mt-2 flex justify-between">
            {lastSevenDays(profile.activity).map(
              ({ date, active, isToday }) => (
                <li key={date.getDay()}>
                  <span
                    aria-hidden="true"
                    className={cn(
                      'grid size-7 place-items-center rounded-full text-xs font-medium',
                      active
                        ? 'bg-accent text-accent-foreground'
                        : 'text-muted-foreground',
                      isToday && 'font-semibold ring-1 ring-primary',
                      isToday && active && 'bg-primary text-primary-foreground',
                    )}
                  >
                    {shortDay.format(date)}
                  </span>
                  <span className="sr-only">
                    {t(
                      active ? 'home.profile.active' : 'home.profile.inactive',
                      {
                        day: longDay.format(date),
                      },
                    )}
                  </span>
                </li>
              ),
            )}
          </ol>
        </div>
      </div>
    </section>
  )
}
