import { betterAuth } from 'better-auth'
import { prismaAdapter } from 'better-auth/adapters/prisma'
import { env } from '../../config/env.js'
import { prisma } from '../../lib/prisma.js'
import { createStarterCategories } from '../knowledge/starter-categories.js'

export const auth = betterAuth({
  appName: 'Sura',
  baseURL: env.BETTER_AUTH_URL,
  basePath: '/api/auth',
  secret: env.BETTER_AUTH_SECRET,
  database: prismaAdapter(prisma, { provider: 'postgresql' }),
  emailAndPassword: { enabled: true },
  databaseHooks: {
    user: {
      create: {
        after: async ({ id }) => {
          try {
            await createStarterCategories(id)
          } catch (error) {
            // The account works without them, so signing up must not fail here
            console.error('Could not create the starting categories', error)
          }
        },
      },
    },
  },
})
