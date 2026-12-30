import { prisma } from '../../lib/prisma.js'
import type { CaptureInput } from './captures.schema.js'

// As in the other modules, every query has the userId in it, so a record of
// another user simply does not exist (404).

const captureFields = { id: true, text: true, createdAt: true } as const

/** What is still in the Inbox, newest first. */
export function listCaptures(userId: string) {
  return prisma.capture.findMany({
    where: { userId, sortedAt: null },
    select: captureFields,
    orderBy: [{ createdAt: 'desc' }, { id: 'desc' }],
  })
}

/** Sending the same id again changes nothing and answers with the first one. */
export function createCapture(userId: string, { id, text }: CaptureInput) {
  return prisma.capture.upsert({
    where: { id, userId },
    create: { id, text, userId },
    update: {},
    select: captureFields,
  })
}

export async function deleteCapture(userId: string, id: string) {
  await prisma.capture.delete({ where: { id, userId } })
}
