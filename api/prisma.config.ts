import { existsSync } from 'node:fs'
import { defineConfig } from 'prisma/config'

// The Prisma CLI does not read .env by itself.
if (existsSync('.env')) process.loadEnvFile('.env')

export default defineConfig({
  schema: 'prisma/schema.prisma',
  migrations: { path: 'prisma/migrations' },
  // Only the CLI uses this. Migrations need the direct connection when the host
  // also has a pooled one, as Neon does. Empty when .env is missing, so
  // `prisma generate` still works on a fresh clone.
  datasource: {
    url: process.env.DATABASE_URL_UNPOOLED || process.env.DATABASE_URL || '',
  },
})
