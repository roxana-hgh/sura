import { createAuthClient } from 'better-auth/react'

// Calls /api/auth on the same origin. In development, Vite sends it to the API.
export const authClient = createAuthClient()
