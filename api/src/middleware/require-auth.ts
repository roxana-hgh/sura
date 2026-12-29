import { fromNodeHeaders } from 'better-auth/node'
import type { NextFunction, Request, Response } from 'express'
import { HttpError } from '../lib/http-error.js'
import { auth } from '../modules/auth/auth.js'

/** Response type of routes behind requireAuth: the signed-in user is known. */
export type AuthResponse = Response<unknown, { userId: string }>

// The user id comes from the session cookie only, never from the request body.
export async function requireAuth(
  req: Request,
  res: AuthResponse,
  next: NextFunction,
) {
  const session = await auth.api.getSession({
    headers: fromNodeHeaders(req.headers),
  })
  if (!session) throw new HttpError(401, 'UNAUTHORIZED', 'Log in first.')

  res.locals.userId = session.user.id
  next()
}
