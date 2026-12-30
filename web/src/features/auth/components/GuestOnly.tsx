import { useState } from 'react'
import { Navigate, Outlet, useLocation } from 'react-router'
import { SplashScreen } from '@/components/common/SplashScreen'
import { authClient } from '../lib/auth-client'

/**
 * Shows the login and register pages to guests only. After signing in, this
 * also sends the user on to the page they first asked for.
 */
export function GuestOnly() {
  const location = useLocation()
  const { data, isPending } = authClient.useSession()

  // The session is checked again on every return to the tab. Only the first
  // check may hide the page, or a half-filled form would be lost.
  const [checked, setChecked] = useState(false)
  if (!isPending && !checked) setChecked(true)

  if (data) {
    return (
      <>
        {/* The app may still have to load */}
        <SplashScreen />
        <Navigate to={location.state?.from ?? '/'} replace />
      </>
    )
  }
  return checked ? <Outlet /> : <SplashScreen />
}
