import { inferAdditionalFields } from 'better-auth/client/plugins'
import { createAuthClient } from 'better-auth/react'
import { cefrLevels, genders } from '@/lib/profile-options'

// Calls /api/auth on the same origin. In development, Vite sends it to the API.
export const authClient = createAuthClient({
  plugins: [
    // Only types: our own user fields, as in api/src/modules/auth/auth.ts
    inferAdditionalFields({
      user: {
        birthDate: { type: 'string', required: false },
        gender: { type: [...genders], required: false },
        level: { type: [...cefrLevels], required: false },
      },
    }),
  ],
})

/** Asks the API again who is signed in, and updates every `useSession`. */
export function refreshSession() {
  authClient.$store.notify('$sessionSignal')
}
