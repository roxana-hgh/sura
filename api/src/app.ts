import express from 'express'
import { errorHandler } from './middleware/error-handler.js'
import { authRouter } from './modules/auth/auth.routes.js'
import { capturesRouter } from './modules/captures/captures.routes.js'
import { grammarRouter } from './modules/grammar/grammar.routes.js'
import { healthRouter } from './modules/health/health.routes.js'
import { knowledgeRouter } from './modules/knowledge/knowledge.routes.js'
import { notesRouter } from './modules/notes/notes.routes.js'
import { reviewsRouter } from './modules/reviews/reviews.routes.js'

// Builds the Express app without listening, so tests can use it directly.
const app = express()

app.disable('x-powered-by')

// Must come before express.json(), because Better Auth reads the raw body itself.
app.use(authRouter)

// Enough for the longest note
app.use(express.json({ limit: '1mb' }))
app.use(healthRouter)
app.use('/api/captures', capturesRouter)
app.use('/api/grammar', grammarRouter)
app.use('/api/knowledge', knowledgeRouter)
app.use('/api/notes', notesRouter)
app.use('/api/reviews', reviewsRouter)

// Must come last
app.use(errorHandler)

// Vercel uses this file as its entry point and needs the app as the default export.
export default app
