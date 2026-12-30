import { authClient } from '../lib/auth-client'

/** The signed-in user. Use it only on pages inside `RequireAuth`. */
export function useCurrentUser() {
  const { data } = authClient.useSession()
  return (
    data?.user ?? {
      id: '',
      name: '',
      email: '',
      birthDate: null,
      gender: null,
      level: null,
    }
  )
}
