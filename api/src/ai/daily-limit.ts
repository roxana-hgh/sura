import { env } from '../config/env.js'
import { HttpError } from '../lib/http-error.js'
import { prisma } from '../lib/prisma.js'

/**
 * Runs one AI request and counts it for the user. All users share the free
 * limit of the providers, so nobody may use it up alone.
 */
export async function withDailyLimit<T>(
  userId: string,
  request: () => Promise<T>,
): Promise<T> {
  // A new day starts at midnight UTC
  const day = new Date(new Date().toISOString().slice(0, 10))
  const where = { userId_day: { userId, day } }

  // Counted before asking, in one query: requests sent at the same time cannot
  // slip through together.
  const { count } = await prisma.aiUsage.upsert({
    where,
    create: { userId, day, count: 1 },
    update: { count: { increment: 1 } },
  })

  try {
    if (count > env.AI_DAILY_LIMIT) {
      throw new HttpError(
        429,
        'AI_DAILY_LIMIT_REACHED',
        'You reached your AI limit for today.',
      )
    }
    return await request()
  } catch (error) {
    // No answer, so it does not count
    await prisma.aiUsage.update({ where, data: { count: { decrement: 1 } } })
    throw error
  }
}
