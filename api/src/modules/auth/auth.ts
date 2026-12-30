import { betterAuth } from 'better-auth'
import { prismaAdapter } from 'better-auth/adapters/prisma'
import { APIError } from 'better-auth/api'
import { env } from '../../config/env.js'
import { CefrLevel, Gender } from '../../generated/prisma/enums.js'
import { prisma } from '../../lib/prisma.js'
import { createStarterGrammarCategories } from '../grammar/starter-categories.js'
import { createStarterCategories } from '../knowledge/starter-categories.js'
import {
  birthDateSchema,
  genderSchema,
  levelSchema,
  nameSchema,
} from './auth.schema.js'

export const auth = betterAuth({
  appName: 'Sura',
  baseURL: env.BETTER_AUTH_URL,
  basePath: '/api/auth',
  secret: env.BETTER_AUTH_SECRET,
  database: prismaAdapter(prisma, { provider: 'postgresql' }),
  emailAndPassword: { enabled: true },
  user: {
    // Saved with authClient.updateUser and returned with the session
    additionalFields: {
      birthDate: {
        type: 'string',
        required: false,
        validator: { input: birthDateSchema },
        // Prisma works with Date objects, the web app with "1995-03-21"
        transform: {
          input: (value) =>
            typeof value === 'string' ? new Date(value) : value,
          output: (value) =>
            value instanceof Date ? value.toISOString().slice(0, 10) : value,
        },
      },
      gender: {
        type: Object.values(Gender),
        required: false,
        validator: { input: genderSchema },
      },
      level: {
        type: Object.values(CefrLevel),
        required: false,
        validator: { input: levelSchema },
      },
    },
  },
  databaseHooks: {
    user: {
      update: {
        // Better Auth itself accepts an empty name here
        before: async (user) => {
          if (user.name === undefined) return
          const name = nameSchema.safeParse(user.name)
          if (!name.success) {
            throw new APIError('BAD_REQUEST', { message: 'Invalid name' })
          }
          return { data: { ...user, name: name.data } }
        },
      },
      create: {
        after: async ({ id }) => {
          try {
            await Promise.all([
              createStarterCategories(id),
              createStarterGrammarCategories(id),
            ])
          } catch (error) {
            // The account works without them, so signing up must not fail here
            console.error('Could not create the starting categories', error)
          }
        },
      },
    },
  },
})
