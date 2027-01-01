import { Prisma } from '../../generated/prisma/client.js'
import { HttpError } from '../../lib/http-error.js'
import { prisma } from '../../lib/prisma.js'
import type { CategoryInput } from '../../lib/schemas.js'
import type { ItemInput, NewItemInput } from './knowledge.schema.js'

// Every query here has the userId in it, so nobody can read or change the
// records of another user. For them such a record simply does not exist (404).

const categoryFields = { id: true, name: true, color: true } as const

const itemFields = {
  id: true,
  term: true,
  meaning: true,
  translation: true,
  explanation: true,
  examples: {
    select: { text: true, translation: true, note: true },
    orderBy: { position: 'asc' },
  },
  type: true,
  partOfSpeech: true,
  pronunciation: true,
  level: true,
  createdAt: true,
  categories: { select: { id: true } },
  // The text in the Inbox that it was made from
  capture: { select: { text: true, createdAt: true } },
} satisfies Prisma.KnowledgeItemSelect

type ItemRow = Prisma.KnowledgeItemGetPayload<{ select: typeof itemFields }>

// The web app works with a list of category ids
function toItem({ categories, ...item }: ItemRow) {
  return { ...item, categoryIds: categories.map(({ id }) => id) }
}

export function listCategories(userId: string) {
  return prisma.knowledgeCategory.findMany({
    where: { userId },
    select: categoryFields,
    orderBy: [{ createdAt: 'asc' }, { id: 'asc' }],
  })
}

export async function createCategory(userId: string, input: CategoryInput) {
  await checkNameIsFree(userId, input.name)
  return prisma.knowledgeCategory.create({
    data: { ...input, userId },
    select: categoryFields,
  })
}

export async function updateCategory(
  userId: string,
  id: string,
  input: CategoryInput,
) {
  await checkNameIsFree(userId, input.name, id)
  return prisma.knowledgeCategory.update({
    where: { id, userId },
    data: input,
    select: categoryFields,
  })
}

/** Its items stay. They only lose this category. */
export async function deleteCategory(userId: string, id: string) {
  await prisma.knowledgeCategory.delete({ where: { id, userId } })
}

/** "grammar" and "Grammar" count as the same name. */
async function checkNameIsFree(userId: string, name: string, ownId?: string) {
  const others = await prisma.knowledgeCategory.findMany({
    where: { userId, id: { not: ownId } },
    select: { name: true },
  })
  if (others.some((other) => other.name.toLowerCase() === name.toLowerCase())) {
    throw new HttpError(
      409,
      'CATEGORY_NAME_TAKEN',
      'You already have a category with this name.',
    )
  }
}

/** Newest first. */
export async function listItems(userId: string) {
  const items = await prisma.knowledgeItem.findMany({
    where: { userId },
    select: itemFields,
    orderBy: [{ createdAt: 'desc' }, { id: 'desc' }],
  })
  return items.map(toItem)
}

/** The place in the list becomes the position. */
function toExampleRows(examples: ItemInput['examples']) {
  return examples.map((example, position) => ({ ...example, position }))
}

/** With a captureId, that text also leaves the Inbox: both happen or neither. */
export async function createItem(userId: string, input: NewItemInput) {
  const { categoryIds, examples, explanation, captureId, ...fields } = input
  await checkOwnsCategories(userId, categoryIds)
  const item = await prisma.$transaction(async (tx) => {
    if (captureId) await takeFromInbox(tx, userId, captureId)
    return tx.knowledgeItem.create({
      data: {
        ...fields,
        explanation: explanation ?? Prisma.DbNull,
        userId,
        captureId,
        examples: { create: toExampleRows(examples) },
        categories: { connect: categoryIds.map((id) => ({ id })) },
      },
      select: itemFields,
    })
  })
  return toItem(item)
}

/** Works only once per capture, so sending twice cannot make two items. */
async function takeFromInbox(
  tx: Prisma.TransactionClient,
  userId: string,
  id: string,
) {
  const { count } = await tx.capture.updateMany({
    where: { id, userId, sortedAt: null },
    data: { sortedAt: new Date() },
  })
  if (count === 0) {
    throw new HttpError(409, 'NOT_IN_INBOX', 'This text is not in the Inbox.')
  }
}

export async function updateItem(userId: string, id: string, input: ItemInput) {
  const { categoryIds, examples, explanation, ...fields } = input
  await checkOwnsCategories(userId, categoryIds)
  const item = await prisma.knowledgeItem.update({
    where: { id, userId },
    data: {
      ...fields,
      explanation: explanation ?? Prisma.DbNull,
      // Both replace the whole list, in one transaction
      examples: { deleteMany: {}, create: toExampleRows(examples) },
      categories: {
        set: categoryIds.map((categoryId) => ({ id: categoryId })),
      },
    },
    select: itemFields,
  })
  return toItem(item)
}

/** Its text from the Inbox goes too: no page would show it anymore. */
export async function deleteItem(userId: string, id: string) {
  await prisma.$transaction(async (tx) => {
    const { captureId } = await tx.knowledgeItem.delete({
      where: { id, userId },
      select: { captureId: true },
    })
    if (!captureId) return
    // Not while another item still comes from the same text
    await tx.capture.deleteMany({
      where: { id: captureId, userId, items: { none: {} } },
    })
  })
}

/** Without this, a user could put an item into the category of someone else. */
async function checkOwnsCategories(userId: string, ids: string[]) {
  const owned = await prisma.knowledgeCategory.count({
    where: { userId, id: { in: ids } },
  })
  if (owned !== ids.length) {
    throw new HttpError(
      400,
      'UNKNOWN_CATEGORY',
      'This category does not exist.',
    )
  }
}
