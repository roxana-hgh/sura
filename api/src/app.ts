import express from 'express'
import { errorHandler } from './middleware/error-handler.js'
import { authRouter } from './modules/auth/auth.routes.js'
import { healthRouter } from './modules/health/health.routes.js'
import { knowledgeRouter } from './modules/knowledge/knowledge.routes.js'

// Builds the Express app without listening, so tests can use it directly.
export function createApp() {
  const app = express()

  app.disable('x-powered-by')

  // Must come before express.json(), because Better Auth reads the raw body itself.
  app.use(authRouter)

  app.use(express.json())
  app.use(healthRouter)
  app.use('/api/knowledge', knowledgeRouter)

  // Must come last
  app.use(errorHandler)

  return app
}
