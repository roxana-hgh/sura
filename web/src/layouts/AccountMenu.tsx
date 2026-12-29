import { useState } from 'react'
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
import { useCurrentUser } from '@/features/auth/hooks/use-current-user'
import { authClient } from '@/features/auth/lib/auth-client'

const itemClass = 'min-h-11 gap-2.5 rounded-xl px-2.5 md:min-h-9'

export function AccountMenu() {
  const { t } = useTranslation()
  const user = useCurrentUser()
  const [logOut, setLogOut] = useState<'idle' | 'busy' | 'failed'>('idle')

  // On success the session is gone and RequireAuth opens /login
  async function handleLogOut() {
    setLogOut('busy')
    const failed = await authClient.signOut().then(
      ({ error }) => Boolean(error),
      () => true,
    )
    setLogOut(failed ? 'failed' : 'idle')
  }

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
        className="w-60 rounded-2xl p-1.5"
      >
        <div className="flex items-center gap-2.5 px-2.5 py-2">
          <UserAvatar name={user.name} className="size-8 text-sm" />
          <div className="min-w-0">
            <p className="truncate text-sm font-semibold">{user.name}</p>
            <p className="truncate text-xs text-muted-foreground">
              {user.email}
            </p>
          </div>
        </div>
        <DropdownMenuSeparator />
        {/* There is no account page yet */}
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
        <DropdownMenuItem
          variant="destructive"
          className={itemClass}
          closeOnClick={false}
          disabled={logOut === 'busy'}
          onClick={handleLogOut}
        >
          <LogOut aria-hidden="true" />
          {t('account.logOut')}
        </DropdownMenuItem>
        <p
          role="alert"
          className="px-2.5 py-1.5 text-xs text-destructive empty:hidden"
        >
          {logOut === 'failed' && t('account.logOutFailed')}
        </p>
      </DropdownMenuContent>
    </DropdownMenu>
  )
}
