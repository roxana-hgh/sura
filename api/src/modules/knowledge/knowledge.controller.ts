import type { Request } from 'express'
import { categorySchema } from '../../lib/schemas.js'
import type { AuthResponse } from '../../middleware/require-auth.js'
import {
  idSchema,
  itemSchema,
  newItemSchema,
  suggestionSchema,
} from './knowledge.schema.js'
import * as knowledge from './knowledge.service.js'
import * as suggestions from './suggestion.service.js'

// Reads and checks the request, calls the service and answers. parse() throws
// on bad input, and the error handler turns that into a 400.

export async function listCategories(_req: Request, res: AuthResponse) {
  res.json(await knowledge.listCategories(res.locals.userId))
}

export async function createCategory(req: Request, res: AuthResponse) {
  const input = categorySchema.parse(req.body)
  res.status(201).json(await knowledge.createCategory(res.locals.userId, input))
}

export async function updateCategory(req: Request, res: AuthResponse) {
  const id = idSchema.parse(req.params.id)
  const input = categorySchema.parse(req.body)
  res.json(await knowledge.updateCategory(res.locals.userId, id, input))
}

export async function deleteCategory(req: Request, res: AuthResponse) {
  const id = idSchema.parse(req.params.id)
  await knowledge.deleteCategory(res.locals.userId, id)
  res.status(204).end()
}

export async function suggestItem(req: Request, res: AuthResponse) {
  const { term, context } = suggestionSchema.parse(req.body)
  res.json(await suggestions.suggestItem(res.locals.userId, term, context))
}

export async function listItems(_req: Request, res: AuthResponse) {
  res.json(await knowledge.listItems(res.locals.userId))
}

export async function createItem(req: Request, res: AuthResponse) {
  const input = newItemSchema.parse(req.body)
  res.status(201).json(await knowledge.createItem(res.locals.userId, input))
}

export async function updateItem(req: Request, res: AuthResponse) {
  const id = idSchema.parse(req.params.id)
  const input = itemSchema.parse(req.body)
  res.json(await knowledge.updateItem(res.locals.userId, id, input))
}

export async function deleteItem(req: Request, res: AuthResponse) {
  const id = idSchema.parse(req.params.id)
  await knowledge.deleteItem(res.locals.userId, id)
  res.status(204).end()
}
