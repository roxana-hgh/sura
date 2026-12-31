import { Router } from 'express'
import { requireAuth } from '../../middleware/require-auth.js'
import * as controller from './reviews.controller.js'

export const reviewsRouter = Router()

// Everything below needs a signed-in user
reviewsRouter.use(requireAuth)

// The cards of the next session
reviewsRouter.get('/due', controller.listDueCards)
// Extra cards at any time: ?cards=forgotten or ?cards=mixed
reviewsRouter.get('/practice', controller.listPracticeCards)
// The results of today and the day of the next review
reviewsRouter.get('/today', controller.getToday)
// For the streak and the heat map of Home
reviewsRouter.get('/days', controller.listReviewDays)
// One answer
reviewsRouter.post('/', controller.addReview)
