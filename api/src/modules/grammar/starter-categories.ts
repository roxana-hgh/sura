import { prisma } from '../../lib/prisma.js'
import type { CategoryInput } from '../../lib/schemas.js'

const starterCategories: CategoryInput[] = [
  { name: 'Tenses', color: 'blue' },
  { name: 'Conditionals', color: 'violet' },
  { name: 'Modals', color: 'orange' },
  { name: 'Articles', color: 'teal' },
]

/** Runs once, right after sign-up. The user can rename or delete them later. */
export async function createStarterGrammarCategories(userId: string) {
  const now = Date.now()
  await prisma.grammarCategory.createMany({
    data: starterCategories.map((category, index) => ({
      ...category,
      userId,
      // Categories are listed by age, so the milliseconds keep this order
      createdAt: new Date(now + index),
    })),
  })
}
