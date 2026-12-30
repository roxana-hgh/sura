import { Router } from 'express'
import { requireAuth } from '../../middleware/require-auth.js'
import * as controller from './captures.controller.js'

export const capturesRouter = Router()

// Everything below needs a signed-in user
capturesRouter.use(requireAuth)

// There is no route to change a capture: its text stays as it was written
capturesRouter.get('/', controller.listCaptures)
capturesRouter.post('/', controller.createCapture)
capturesRouter.delete('/:id', controller.deleteCapture)
