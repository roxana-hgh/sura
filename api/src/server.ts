import { createApp } from './app.js'
import { env } from './config/env.js'
import { prisma } from './lib/prisma.js'

// Prisma connects on the first query, so run one now to fail early.
try {
  await prisma.$queryRaw`SELECT 1`
  console.log('Database connected')
} catch (error) {
  console.error('Could not connect to the database. Check DATABASE_URL.')
  console.error(error instanceof Error ? error.message.trim() : error)
  process.exit(1)
}

createApp().listen(env.PORT, (error) => {
  if (error) throw error
  console.log(`API listening on http://localhost:${env.PORT}`)
})
