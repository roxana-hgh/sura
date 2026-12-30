import { Router } from 'express'
import { requireAuth } from '../../middleware/require-auth.js'
import * as controller from './knowledge.controller.js'

export const knowledgeRouter = Router()

// Everything below needs a signed-in user
knowledgeRouter.use(requireAuth)

knowledgeRouter.get('/categories', controller.listCategories)
knowledgeRouter.post('/categories', controller.createCategory)
knowledgeRouter.put('/categories/:id', controller.updateCategory)
knowledgeRouter.delete('/categories/:id', controller.deleteCategory)

// Asks the AI, saves nothing
knowledgeRouter.post('/suggestions', controller.suggestItem)

knowledgeRouter.get('/items', controller.listItems)
knowledgeRouter.post('/items', controller.createItem)
knowledgeRouter.put('/items/:id', controller.updateItem)
knowledgeRouter.delete('/items/:id', controller.deleteItem)
