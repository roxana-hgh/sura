import type { Request } from 'express'
import { categorySchema } from '../../lib/schemas.js'
import type { AuthResponse } from '../../middleware/require-auth.js'
import {
  identifySchema,
  idSchema,
  suggestionSchema,
  topicSchema,
} from './grammar.schema.js'
import * as grammar from './grammar.service.js'
import { identifyTopic } from './identify.service.js'
import * as suggestions from './suggestion.service.js'

export async function listCategories(_req: Request, res: AuthResponse) {
  res.json(await grammar.listCategories(res.locals.userId))
}

export async function createCategory(req: Request, res: AuthResponse) {
  const input = categorySchema.parse(req.body)
  res.status(201).json(await grammar.createCategory(res.locals.userId, input))
}

export async function updateCategory(req: Request, res: AuthResponse) {
  const id = idSchema.parse(req.params.id)
  const input = categorySchema.parse(req.body)
  res.json(await grammar.updateCategory(res.locals.userId, id, input))
}

export async function deleteCategory(req: Request, res: AuthResponse) {
  const id = idSchema.parse(req.params.id)
  await grammar.deleteCategory(res.locals.userId, id)
  res.status(204).end()
}

export async function suggestTopic(req: Request, res: AuthResponse) {
  const { title } = suggestionSchema.parse(req.body)
  res.json(await suggestions.suggestTopic(res.locals.userId, title))
}

export async function identify(req: Request, res: AuthResponse) {
  const { text, context } = identifySchema.parse(req.body)
  res.json(await identifyTopic(res.locals.userId, text, context))
}

export async function listTopics(_req: Request, res: AuthResponse) {
  res.json(await grammar.listTopics(res.locals.userId))
}

export async function getTopic(req: Request, res: AuthResponse) {
  const id = idSchema.parse(req.params.id)
  res.json(await grammar.getTopic(res.locals.userId, id))
}

export async function createTopic(req: Request, res: AuthResponse) {
  const input = topicSchema.parse(req.body)
  res.status(201).json(await grammar.createTopic(res.locals.userId, input))
}

export async function updateTopic(req: Request, res: AuthResponse) {
  const id = idSchema.parse(req.params.id)
  const input = topicSchema.parse(req.body)
  res.json(await grammar.updateTopic(res.locals.userId, id, input))
}

export async function deleteTopic(req: Request, res: AuthResponse) {
  const id = idSchema.parse(req.params.id)
  await grammar.deleteTopic(res.locals.userId, id)
  res.status(204).end()
}
