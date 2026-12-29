import { Bell } from 'lucide-react'
import { useTranslation } from 'react-i18next'
import { Link } from 'react-router'
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuGroup,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu'
import { dueItems, latestCaptures, type CaptureStatus } from '@/mocks/home'

const countCaptures = (status: CaptureStatus) =>
  latestCaptures.filter((capture) => capture.status === status).length

export function NotificationsMenu() {
  const { t } = useTranslation()

  const notifications = (
    [
      { id: 'due', to: '/review', count: dueItems.length },
      { id: 'pending', to: '/inbox', count: countCaptures('pendingReview') },
      { id: 'failed', to: '/inbox', count: countCaptures('failed') },
    ] as const
  ).filter(({ count }) => count > 0)

  return (
    <DropdownMenu>
      <DropdownMenuTrigger
        aria-label={t('notifications.open', { count: notifications.length })}
        className="relative grid size-11 place-items-center rounded-full text-muted-foreground outline-none hover:bg-muted focus-visible:ring-2 focus-visible:ring-ring data-popup-open:bg-muted md:size-9"
      >
        <Bell aria-hidden="true" className="size-4.5" />
        {notifications.length > 0 ? (
          <span
            aria-hidden="true"
            className="absolute end-1.5 top-1.5 grid size-4 place-items-center rounded-full bg-highlight text-[0.625rem] leading-none font-semibold text-highlight-foreground ring-2 ring-background md:end-0.5 md:top-0.5"
          >
            {notifications.length}
          </span>
        ) : null}
      </DropdownMenuTrigger>
      <DropdownMenuContent
        align="end"
        sideOffset={8}
        className="w-64 rounded-2xl p-1.5"
      >
        <DropdownMenuGroup>
          <DropdownMenuLabel className="px-2.5 py-1.5">
            {t('notifications.title')}
          </DropdownMenuLabel>
          {notifications.map(({ id, to, count }) => (
            <DropdownMenuItem
              key={id}
              className="min-h-11 rounded-xl px-2.5 md:min-h-9"
              render={<Link to={to} />}
            >
              {t(`notifications.${id}`, { count })}
            </DropdownMenuItem>
          ))}
          {notifications.length === 0 ? (
            <p className="px-2.5 pb-2 text-sm text-muted-foreground">
              {t('notifications.empty')}
            </p>
          ) : null}
        </DropdownMenuGroup>
      </DropdownMenuContent>
    </DropdownMenu>
  )
}
