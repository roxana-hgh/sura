import { Prisma } from '../../generated/prisma/client.js'
import { HttpError } from '../../lib/http-error.js'
import { prisma } from '../../lib/prisma.js'
import type { CategoryInput } from '../../lib/schemas.js'
import type { TopicInput } from './grammar.schema.js'

// As in the knowledge module, every query has the userId in it, so a record of
// another user simply does not exist (404).

const categoryFields = { id: true, name: true, color: true } as const

const byPosition = { orderBy: { position: 'asc' } } as const

/** What the list shows */
const summaryFields = {
  id: true,
  title: true,
  summary: true,
  level: true,
  categoryId: true,
  createdAt: true,
  patterns: { select: { label: true, pattern: true }, ...byPosition },
} satisfies Prisma.GrammarTopicSelect

const exampleFields = {
  text: true,
  wrong: true,
  translation: true,
  note: true,
} as const

const topicFields = {
  ...summaryFields,
  explanation: true,
  usages: {
    select: {
      title: true,
      description: true,
      examples: { select: exampleFields, ...byPosition },
    },
    ...byPosition,
  },
  // The others are inside their usage
  examples: { where: { usageId: null }, select: exampleFields, ...byPosition },
} satisfies Prisma.GrammarTopicSelect

export function listCategories(userId: string) {
  return prisma.grammarCategory.findMany({
    where: { userId },
    select: categoryFields,
    orderBy: [{ createdAt: 'asc' }, { id: 'asc' }],
  })
}

export async function createCategory(userId: string, input: CategoryInput) {
  await checkNameIsFree(userId, input.name)
  return prisma.grammarCategory.create({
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
  return prisma.grammarCategory.update({
    where: { id, userId },
    data: input,
    select: categoryFields,
  })
}

/** Its topics stay. They only lose this category. */
export async function deleteCategory(userId: string, id: string) {
  await prisma.grammarCategory.delete({ where: { id, userId } })
}

/** "tenses" and "Tenses" count as the same name. */
async function checkNameIsFree(userId: string, name: string, ownId?: string) {
  const others = await prisma.grammarCategory.findMany({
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

/** Newest first, without the parts that only the page of a topic shows. */
export function listTopics(userId: string) {
  return prisma.grammarTopic.findMany({
    where: { userId },
    select: summaryFields,
    orderBy: [{ createdAt: 'desc' }, { id: 'desc' }],
  })
}

export function getTopic(userId: string, id: string) {
  return prisma.grammarTopic.findUniqueOrThrow({
    where: { id, userId },
    select: topicFields,
  })
}

export async function createTopic(userId: string, input: TopicInput) {
  await checkOwnsCategory(userId, input.categoryId)
  const id = await prisma.$transaction(async (tx) => {
    const topic = await tx.grammarTopic.create({
      data: {
        ...ownFields(input),
        userId,
        patterns: { create: withPosition(input.patterns) },
      },
      select: { id: true },
    })
    await addUsagesAndExamples(tx, topic.id, input)
    return topic.id
  })
  return getTopic(userId, id)
}

export async function updateTopic(
  userId: string,
  id: string,
  input: TopicInput,
) {
  await checkOwnsCategory(userId, input.categoryId)
  await prisma.$transaction(async (tx) => {
    await tx.grammarTopic.update({
      where: { id, userId },
      data: {
        ...ownFields(input),
        // Every list is replaced as a whole
        patterns: { deleteMany: {}, create: withPosition(input.patterns) },
        usages: { deleteMany: {} },
        examples: { deleteMany: {} },
      },
      select: { id: true },
    })
    await addUsagesAndExamples(tx, id, input)
  })
  return getTopic(userId, id)
}

export async function deleteTopic(userId: string, id: string) {
  await prisma.grammarTopic.delete({ where: { id, userId } })
}

/** The columns of the topic itself */
function ownFields(input: TopicInput) {
  const { title, summary, level, categoryId, explanation } = input
  return {
    title,
    summary,
    // Not sent means empty: the web app always sends the whole topic
    level: level ?? null,
    categoryId: categoryId ?? null,
    explanation: explanation ?? Prisma.DbNull,
  }
}

/** The place in the list becomes the position. */
function withPosition<T extends object>(rows: T[]) {
  return rows.map((row, position) => ({ ...row, position }))
}

/** Sets the topic and usage of every example here, never from the request. */
async function addUsagesAndExamples(
  tx: Prisma.TransactionClient,
  topicId: string,
  { usages, examples }: TopicInput,
) {
  const saved = await tx.grammarUsage.createManyAndReturn({
    data: usages.map(({ title, description }, position) => ({
      title,
      description,
      position,
      topicId,
    })),
    select: { id: true, position: true },
  })
  await tx.grammarExample.createMany({
    data: [
      ...withPosition(examples).map((example) => ({ ...example, topicId })),
      ...saved.flatMap(({ id: usageId, position }) =>
        withPosition(usages[position]?.examples ?? []).map((example) => ({
          ...example,
          topicId,
          usageId,
        })),
      ),
    ],
  })
}

/** Without this, a user could put a topic into the category of someone else. */
async function checkOwnsCategory(
  userId: string,
  id: string | null | undefined,
) {
  if (!id) return
  const owned = await prisma.grammarCategory.count({ where: { userId, id } })
  if (!owned) {
    throw new HttpError(
      400,
      'UNKNOWN_CATEGORY',
      'This category does not exist.',
    )
  }
}
