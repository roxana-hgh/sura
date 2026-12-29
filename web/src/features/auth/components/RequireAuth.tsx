import { useTranslation } from 'react-i18next'
import { Navigate, Outlet, useLocation } from 'react-router'
import logoMark from '@/assets/brand/logo-mark.webp'
import { Button } from '@/components/ui/button'
import { authClient } from '../lib/auth-client'

/**
 * Shows the app to signed-in users and sends everyone else to /login.
 * This only guides the user: the API must check the session itself.
 */
export function RequireAuth() {
  const { t } = useTranslation()
  const location = useLocation()
  const { data, isPending, error, refetch } = authClient.useSession()

  if (data) return <Outlet />

  if (isPending) {
    return (
      <div role="status" className="grid min-h-svh place-items-center">
        <span className="sr-only">{t('auth.session.checking')}</span>
        {/* Appears only when the check is slow */}
        <img
          src={logoMark}
          alt=""
          className="size-12 animate-in object-contain delay-500 duration-300 fill-mode-both fade-in-0"
        />
      </div>
    )
  }

  // The API is unreachable, so we do not know if the user is signed in
  if (error) {
    return (
      <main className="grid min-h-svh place-content-center justify-items-center px-5 text-center">
        <h1 className="font-heading text-2xl font-semibold tracking-tight text-balance">
          {t('auth.session.failedTitle')}
        </h1>
        <p className="mt-2 mb-5 text-sm text-pretty text-muted-foreground">
          {t('auth.session.failedDescription')}
        </p>
        <Button size="lg" onClick={() => refetch()}>
          {t('auth.session.retry')}
        </Button>
      </main>
    )
  }

  return <Navigate to="/login" replace state={{ from: location }} />
}
