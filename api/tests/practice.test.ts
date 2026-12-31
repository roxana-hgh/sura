import assert from 'node:assert/strict'
import { test } from 'node:test'
import { pickPractice } from '../src/modules/reviews/practice.js'

const day = new Date('2026-12-31')

/** For example items('weak', 3, 0): weak0, weak1, weak2 at step 0 */
function items(name: string, count: number, reviewStep: number) {
  return Array.from({ length: count }, (_, index) => ({
    id: `${name}${index}`,
    reviewStep,
    reviewDueOn: day,
  }))
}

function newItems(count: number) {
  return items('new', count, 0).map((item) => ({ ...item, reviewDueOn: null }))
}

function countOf(name: string, ids: string[]) {
  return ids.filter((id) => id.startsWith(name)).length
}

test('mostly weak items, with three known ones as a surprise', () => {
  const ids = pickPractice([
    ...items('weak', 20, 0),
    ...items('known', 20, 4),
    ...newItems(20),
  ])

  assert.equal(new Set(ids).size, 10)
  assert.equal(countOf('weak', ids), 7)
  assert.equal(countOf('known', ids), 3)
})

test('forgotten items come before those remembered once', () => {
  const ids = pickPractice([
    ...items('once', 20, 1),
    ...items('forgotten', 10, 0),
  ])
  assert.equal(countOf('forgotten', ids), 10)
})

test('new items fill the empty places, the first ones first', () => {
  const ids = pickPractice([...items('weak', 2, 0), ...newItems(20)])

  assert.equal(countOf('weak', ids), 2)
  assert.deepEqual(
    ids.filter((id) => id.startsWith('new')).sort(),
    [0, 1, 2, 3, 4, 5, 6, 7].map((index) => `new${index}`),
  )
})

test('works with only known items, with one item and with none', () => {
  assert.equal(pickPractice(items('known', 20, 6)).length, 10)
  assert.deepEqual(pickPractice(items('known', 1, 6)), ['known0'])
  assert.deepEqual(pickPractice([]), [])
})
