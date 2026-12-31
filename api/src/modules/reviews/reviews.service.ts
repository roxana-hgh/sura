import type { Prisma } from '../../generated/prisma/client.js'
import { prisma } from '../../lib/prisma.js'
import type { ReviewInput } from './reviews.schema.js'
import { directionOf, nextSchedule } from './schedule.js'

// As in the other modules, every query has the userId in it, so a record of
// another user simply does not exist (404).

const MAX_CARDS = 20
/** Otherwise the first day would bring all saved items at once */
const MAX_NEW_PER_DAY = 10

const cardFields = {
  id: true,
  term: true,
  pronunciation: true,
  meaning: true,
  translation: true,
  examples: {
    select: { text: true, translation: true, note: true },
    orderBy: { position: 'asc' },
  },
  // Only to choose the direction
  type: true,
  reviewStep: true,
} satisfies Prisma.KnowledgeItemSelect

type CardRow = Prisma.KnowledgeItemGetPayload<{ select: typeof cardFields }>

function toCard({ type, reviewStep, ...card }: CardRow) {
  return { ...card, direction: directionOf({ type, reviewStep }) }
}

const scheduleFields = { reviewStep: true, reviewDueOn: true } as const

/** The cards of the next session: first what is due, then new items. */
export async function listDueCards(userId: string, today: Date) {
  // Without one of these the back of the card would be empty
  const reviewable = {
    userId,
    OR: [{ meaning: { not: null } }, { translation: { not: null } }],
  } satisfies Prisma.KnowledgeItemWhereInput

  const [due, startedToday] = await Promise.all([
    prisma.knowledgeItem.findMany({
      where: { ...reviewable, reviewDueOn: { lte: today } },
      select: cardFields,
      orderBy: [{ reviewDueOn: 'asc' }, { id: 'asc' }],
      take: MAX_CARDS,
    }),
    // Items with their very first review today
    prisma.knowledgeItem.count({
      where: {
        userId,
        reviews: {
          some: { reviewedOn: today },
          none: { reviewedOn: { lt: today } },
        },
      },
    }),
  ])

  const newCount = Math.min(
    MAX_CARDS - due.length,
    MAX_NEW_PER_DAY - startedToday,
  )
  if (newCount <= 0) return due.map(toCard)

  const fresh = await prisma.knowledgeItem.findMany({
    where: { ...reviewable, reviewDueOn: null },
    select: cardFields,
    orderBy: [{ createdAt: 'asc' }, { id: 'asc' }],
    take: newCount,
  })
  return [...due, ...fresh].map(toCard)
}

/** The days with a review, oldest first, and how many items each one had. */
export function listReviewDays(userId: string) {
  // A card that came back in the same session is one item. Prisma cannot count
  // distinct values in a group, so this one is SQL.
  return prisma.$queryRaw<{ day: string; count: number }[]>`
    SELECT "reviewedOn"::text AS "day", COUNT(DISTINCT "itemId")::int AS "count"
    FROM "reviews"
    WHERE "userId" = ${userId}
    GROUP BY "reviewedOn"
    ORDER BY "reviewedOn"`
}

/**
 * Stores the answer and moves the item to its next day: both happen or neither.
 * Sending the same id again changes nothing.
 */
export function addReview(
  userId: string,
  { id, itemId, result }: ReviewInput,
  today: Date,
) {
  return prisma.$transaction(async (tx) => {
    // Locks the item until the end, so two answers at the same time cannot both
    // move it
    await tx.$queryRaw`SELECT 1 FROM "knowledge_items" WHERE "id" = ${itemId}::uuid AND "userId" = ${userId} FOR UPDATE`
    const item = await tx.knowledgeItem.findUniqueOrThrow({
      where: { id: itemId, userId },
      select: scheduleFields,
    })

    const { count } = await tx.review.createMany({
      data: { id, itemId, userId, result, reviewedOn: today },
      skipDuplicates: true,
    })
    if (count === 0) return item

    return tx.knowledgeItem.update({
      where: { id: itemId, userId },
      data: nextSchedule(item, result, today),
      select: scheduleFields,
    })
  })
}
