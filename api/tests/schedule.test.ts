import assert from 'node:assert/strict'
import { test } from 'node:test'
import {
  directionOf,
  nextSchedule,
  todayIn,
  type Schedule,
} from '../src/modules/reviews/schedule.js'

const today = new Date('2026-12-31')
const newItem: Schedule = { reviewStep: 0, reviewDueOn: null }

test('each "Got it" waits longer, up to 60 days', () => {
  let schedule = newItem
  let day = today
  const waits: number[] = []

  for (let i = 0; i < 8; i++) {
    schedule = nextSchedule(schedule, 'gotIt', day)
    waits.push((schedule.reviewDueOn!.getTime() - day.getTime()) / 86_400_000)
    day = schedule.reviewDueOn!
  }

  assert.deepEqual(waits, [1, 3, 7, 14, 30, 60, 60, 60])
})

test('"Forgot" starts again and is due the next day', () => {
  const known = { reviewStep: 4, reviewDueOn: today }

  assert.deepEqual(nextSchedule(known, 'forgot', today), {
    reviewStep: 0,
    reviewDueOn: new Date('2027-01-01'),
  })
})

test('"Got it" before the item is due changes nothing', () => {
  const forgotten = nextSchedule(newItem, 'forgot', today)
  assert.deepEqual(nextSchedule(forgotten, 'gotIt', today), forgotten)

  const known = { reviewStep: 5, reviewDueOn: new Date('2027-01-20') }
  assert.deepEqual(nextSchedule(known, 'gotIt', today), known)
})

test('"Forgot" starts again also before the item is due', () => {
  const known = { reviewStep: 5, reviewDueOn: new Date('2027-01-20') }
  assert.deepEqual(nextSchedule(known, 'forgot', today), {
    reviewStep: 0,
    reviewDueOn: new Date('2027-01-01'),
  })
})

test('a late review counts from today, not from the day it was due', () => {
  const late = { reviewStep: 1, reviewDueOn: new Date('2026-12-01') }

  assert.deepEqual(nextSchedule(late, 'gotIt', today), {
    reviewStep: 2,
    reviewDueOn: new Date('2027-01-03'),
  })
})

test('the card turns around after two "Got it" in a row', () => {
  const directions = [0, 1, 2, 6].map((reviewStep) =>
    directionOf({ reviewStep, type: 'word' }),
  )
  assert.deepEqual(directions, [
    'termToMeaning',
    'termToMeaning',
    'meaningToTerm',
    'meaningToTerm',
  ])
  // Without a type it may still be a word
  assert.equal(directionOf({ reviewStep: 2, type: null }), 'meaningToTerm')
})

test('a sentence never turns around', () => {
  assert.equal(
    directionOf({ reviewStep: 6, type: 'sentence' }),
    'termToMeaning',
  )
})

test('today is the day of the user, not of the server', () => {
  const now = new Date('2026-12-31T21:00:00Z')

  assert.deepEqual(todayIn('UTC', now), new Date('2026-12-31'))
  assert.deepEqual(todayIn('Asia/Tokyo', now), new Date('2027-01-01'))
  assert.deepEqual(todayIn('America/New_York', now), new Date('2026-12-31'))
})
