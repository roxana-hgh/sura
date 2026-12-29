import { createAuthClient } from 'better-auth/react'

// Calls /api/auth on the same origin. In development, Vite sends it to the API.
export const authClient = createAuthClient()

/** Asks the API again who is signed in, and updates every `useSession`. */
export function refreshSession() {
  authClient.$store.notify('$sessionSignal')
}
