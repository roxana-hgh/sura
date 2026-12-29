import { prisma } from '../../lib/prisma.js'
import type { CategoryInput } from './knowledge.schema.js'

const starterCategories: CategoryInput[] = [
  { name: 'Vocabulary', color: 'blue' },
  { name: 'Expressions', color: 'orange' },
  { name: 'Phrasal verbs', color: 'violet' },
  { name: 'Collocations', color: 'teal' },
  { name: 'Grammar', color: 'green' },
  { name: 'Sentences', color: 'yellow' },
  { name: 'Mistakes', color: 'red' },
]

/** Runs once, right after sign-up. The user can rename or delete them later. */
export async function createStarterCategories(userId: string) {
  const now = Date.now()
  await prisma.knowledgeCategory.createMany({
    data: starterCategories.map((category, index) => ({
      ...category,
      userId,
      // Categories are listed by age, so the milliseconds keep this order
      createdAt: new Date(now + index),
    })),
  })
}
