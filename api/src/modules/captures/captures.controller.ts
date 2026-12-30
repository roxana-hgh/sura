import type { Request } from 'express'
import type { AuthResponse } from '../../middleware/require-auth.js'
import { captureSchema, idSchema } from './captures.schema.js'
import * as captures from './captures.service.js'

export async function listCaptures(_req: Request, res: AuthResponse) {
  res.json(await captures.listCaptures(res.locals.userId))
}

export async function createCapture(req: Request, res: AuthResponse) {
  const input = captureSchema.parse(req.body)
  res.status(201).json(await captures.createCapture(res.locals.userId, input))
}

export async function deleteCapture(req: Request, res: AuthResponse) {
  const id = idSchema.parse(req.params.id)
  await captures.deleteCapture(res.locals.userId, id)
  res.status(204).end()
}
