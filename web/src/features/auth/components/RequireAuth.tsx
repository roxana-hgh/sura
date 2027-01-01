import { useState } from 'react'
import { useTranslation } from 'react-i18next'
import { Navigate, Outlet, useLocation } from 'react-router'
import { SplashScreen } from '@/components/common/SplashScreen'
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
  const [isRetrying, setIsRetrying] = useState(false)

  async function retry() {
    setIsRetrying(true)
    try {
      await refetch()
    } finally {
      setIsRetrying(false)
    }
  }

  if (data) return <Outlet />

  if (isPending) return <SplashScreen />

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
        <Button size="lg" isLoading={isRetrying} onClick={() => void retry()}>
          {t('auth.session.retry')}
        </Button>
      </main>
    )
  }

  return (
    <>
      {/* The login page may still have to load */}
      <SplashScreen />
      <Navigate to="/login" replace state={{ from: location }} />
    </>
  )
}
