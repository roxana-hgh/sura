import { MutationCache, QueryCache, QueryClient } from '@tanstack/react-query'
import { refreshSession } from '@/features/auth/lib/auth-client'
import { errorStatus } from './api'

// The session ended, for example in another tab. Checking it again makes
// RequireAuth open /login.
function handleError(error: unknown) {
  if (errorStatus(error) === 401) refreshSession()
}

/** Keeps a copy of the server data and knows when to load it again. */
export const queryClient = new QueryClient({
  queryCache: new QueryCache({ onError: handleError }),
  mutationCache: new MutationCache({ onError: handleError }),
  defaultOptions: {
    queries: {
      // Trying again only helps when the server or the network failed
      retry: (count, error) => {
        const status = errorStatus(error)
        return count < 2 && (status === undefined || status >= 500)
      },
      // Offline, fail and say so instead of waiting silently
      networkMode: 'always',
    },
    mutations: { networkMode: 'always' },
  },
})
