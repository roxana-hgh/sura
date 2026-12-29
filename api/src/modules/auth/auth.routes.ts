import { toNodeHandler } from 'better-auth/node'
import { Router } from 'express'
import { auth } from './auth.js'

export const authRouter = Router()

// Better Auth handles every path below /api/auth, for example /sign-up/email.
authRouter.all('/api/auth/{*path}', toNodeHandler(auth))
