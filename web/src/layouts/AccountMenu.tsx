import { LogOut, Settings, User } from 'lucide-react'
import { useTranslation } from 'react-i18next'
import { Link } from 'react-router'
import { UserAvatar } from '@/components/common/UserAvatar'
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu'
import { user } from '@/mocks/user'

const itemClass = 'min-h-11 gap-2.5 rounded-xl px-2.5 md:min-h-9'

export function AccountMenu() {
  const { t } = useTranslation()

  return (
    <DropdownMenu>
      <DropdownMenuTrigger
        aria-label={t('account.open')}
        className="grid size-11 place-items-center rounded-full outline-none hover:bg-muted focus-visible:ring-2 focus-visible:ring-ring data-popup-open:bg-muted md:size-9"
      >
        <UserAvatar name={user.name} className="size-7 text-xs" />
      </DropdownMenuTrigger>
      <DropdownMenuContent
        align="end"
        sideOffset={8}
        className="w-52 rounded-2xl p-1.5"
      >
        <div className="flex items-center gap-2.5 px-2.5 py-2">
          <UserAvatar name={user.name} className="size-8 text-sm" />
          <p className="truncate text-sm font-semibold">{user.name}</p>
        </div>
        <DropdownMenuSeparator />
        {/* Account and log out need sign-in, which comes in Phase 2 */}
        <DropdownMenuItem disabled className={itemClass}>
          <User aria-hidden="true" />
          {t('account.account')}
        </DropdownMenuItem>
        <DropdownMenuItem
          className={itemClass}
          render={<Link to="/settings" />}
        >
          <Settings aria-hidden="true" />
          {t('nav.settings')}
        </DropdownMenuItem>
        <DropdownMenuSeparator />
        <DropdownMenuItem disabled variant="destructive" className={itemClass}>
          <LogOut aria-hidden="true" />
          {t('account.logOut')}
        </DropdownMenuItem>
      </DropdownMenuContent>
    </DropdownMenu>
  )
}
