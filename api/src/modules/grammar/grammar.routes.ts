import { Router } from 'express'
import { requireAuth } from '../../middleware/require-auth.js'
import * as controller from './grammar.controller.js'

export const grammarRouter = Router()

// Everything below needs a signed-in user
grammarRouter.use(requireAuth)

grammarRouter.get('/categories', controller.listCategories)
grammarRouter.post('/categories', controller.createCategory)
grammarRouter.put('/categories/:id', controller.updateCategory)
grammarRouter.delete('/categories/:id', controller.deleteCategory)

// Asks the AI, saves nothing
grammarRouter.post('/suggestions', controller.suggestTopic)
grammarRouter.post('/identify', controller.identify)

grammarRouter.get('/topics', controller.listTopics)
grammarRouter.post('/topics', controller.createTopic)
grammarRouter.get('/topics/:id', controller.getTopic)
grammarRouter.put('/topics/:id', controller.updateTopic)
grammarRouter.delete('/topics/:id', controller.deleteTopic)
