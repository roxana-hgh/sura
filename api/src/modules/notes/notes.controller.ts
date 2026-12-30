import type { Request } from 'express'
import type { AuthResponse } from '../../middleware/require-auth.js'
import {
  folderSchema,
  idSchema,
  listSchema,
  newNoteSchema,
  noteSchema,
} from './notes.schema.js'
import * as notes from './notes.service.js'

export async function listFolders(_req: Request, res: AuthResponse) {
  res.json(await notes.listFolders(res.locals.userId))
}

export async function createFolder(req: Request, res: AuthResponse) {
  const input = folderSchema.parse(req.body)
  res.status(201).json(await notes.createFolder(res.locals.userId, input))
}

export async function updateFolder(req: Request, res: AuthResponse) {
  const id = idSchema.parse(req.params.id)
  const input = folderSchema.parse(req.body)
  res.json(await notes.updateFolder(res.locals.userId, id, input))
}

export async function deleteFolder(req: Request, res: AuthResponse) {
  const id = idSchema.parse(req.params.id)
  await notes.deleteFolder(res.locals.userId, id)
  res.status(204).end()
}

export async function listNotes(req: Request, res: AuthResponse) {
  const { search } = listSchema.parse(req.query)
  res.json(await notes.listNotes(res.locals.userId, search))
}

export async function getNote(req: Request, res: AuthResponse) {
  const id = idSchema.parse(req.params.id)
  res.json(await notes.getNote(res.locals.userId, id))
}

export async function createNote(req: Request, res: AuthResponse) {
  const input = newNoteSchema.parse(req.body)
  res.status(201).json(await notes.createNote(res.locals.userId, input))
}

export async function updateNote(req: Request, res: AuthResponse) {
  const id = idSchema.parse(req.params.id)
  const input = noteSchema.parse(req.body)
  res.json(await notes.updateNote(res.locals.userId, id, input))
}

export async function deleteNote(req: Request, res: AuthResponse) {
  const id = idSchema.parse(req.params.id)
  await notes.deleteNote(res.locals.userId, id)
  res.status(204).end()
}
