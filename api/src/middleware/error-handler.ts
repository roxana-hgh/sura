import type { ErrorRequestHandler } from 'express'
import { z } from 'zod'
import { Prisma } from '../generated/prisma/client.js'
import { HttpError } from '../lib/http-error.js'

// Every error ends here, in one shape: { code, message }.
export const errorHandler: ErrorRequestHandler = (error, _req, res, next) => {
  if (res.headersSent) return next(error)

  const { status, code, message } = describe(error)
  // The details stay in our log. The browser only gets a general message.
  if (status === 500) console.error(error)
  res.status(status).json({ code, message })
}

function describe(error: unknown) {
  if (error instanceof HttpError) return error

  if (error instanceof z.ZodError) {
    return new HttpError(400, 'INVALID_INPUT', z.prettifyError(error))
  }
  if (error instanceof Prisma.PrismaClientKnownRequestError) {
    // The record does not exist, or belongs to another user
    if (error.code === 'P2025') {
      return new HttpError(404, 'NOT_FOUND', 'Not found.')
    }
    if (error.code === 'P2002') {
      return new HttpError(409, 'CONFLICT', 'This already exists.')
    }
  }
  // express.json(): broken JSON (400) or a body that is too large (413)
  const status =
    error instanceof Error && 'status' in error ? Number(error.status) : 500
  if (status >= 400 && status < 500) {
    return new HttpError(status, 'BAD_REQUEST', 'Could not read the request.')
  }
  return new HttpError(500, 'INTERNAL_ERROR', 'Something went wrong.')
}
