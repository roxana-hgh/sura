import type { Request } from 'express'
import type { AuthResponse } from '../../middleware/require-auth.js'
import {
  practiceSchema,
  reviewSchema,
  timeZoneSchema,
} from './reviews.schema.js'
import * as reviews from './reviews.service.js'
import { todayIn } from './schedule.js'

function today(req: Request) {
  return todayIn(timeZoneSchema.parse(req.get('x-time-zone')))
}

export async function listDueCards(req: Request, res: AuthResponse) {
  res.json(await reviews.listDueCards(res.locals.userId, today(req)))
}

export async function listPracticeCards(req: Request, res: AuthResponse) {
  const { cards } = practiceSchema.parse(req.query)
  const { userId } = res.locals
  res.json(
    cards === 'forgotten'
      ? await reviews.listForgottenCards(userId, today(req))
      : await reviews.listPracticeCards(userId),
  )
}

export async function getToday(req: Request, res: AuthResponse) {
  res.json(await reviews.getToday(res.locals.userId, today(req)))
}

export async function listReviewDays(_req: Request, res: AuthResponse) {
  res.json(await reviews.listReviewDays(res.locals.userId))
}

export async function addReview(req: Request, res: AuthResponse) {
  const input = reviewSchema.parse(req.body)
  res
    .status(201)
    .json(await reviews.addReview(res.locals.userId, input, today(req)))
}
