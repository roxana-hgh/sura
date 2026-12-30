import { Router } from 'express'
import { requireAuth } from '../../middleware/require-auth.js'
import * as controller from './notes.controller.js'

export const notesRouter = Router()

// Everything below needs a signed-in user
notesRouter.use(requireAuth)

// Before /:id, or "folders" would be read as an id
notesRouter.get('/folders', controller.listFolders)
notesRouter.post('/folders', controller.createFolder)
notesRouter.put('/folders/:id', controller.updateFolder)
notesRouter.delete('/folders/:id', controller.deleteFolder)

notesRouter.get('/', controller.listNotes)
notesRouter.post('/', controller.createNote)
notesRouter.get('/:id', controller.getNote)
notesRouter.patch('/:id', controller.updateNote)
notesRouter.delete('/:id', controller.deleteNote)
