import { Prisma } from '../../generated/prisma/client.js'
import { HttpError } from '../../lib/http-error.js'
import { prisma } from '../../lib/prisma.js'
import { plainText } from '../../lib/rich-text.js'
import type { FolderInput, NewNoteInput, NoteInput } from './notes.schema.js'

// As in the knowledge module, every query has the userId in it, so a record of
// another user simply does not exist (404).

const folderFields = { id: true, name: true } as const

const noteFields = {
  id: true,
  title: true,
  folderId: true,
  createdAt: true,
  updatedAt: true,
  items: { select: { id: true } },
} as const

const previewLength = 200

// The web app works with a list of item ids
function withItemIds<T extends { items: { id: string }[] }>({
  items,
  ...note
}: T) {
  return { ...note, itemIds: items.map(({ id }) => id) }
}

export function listFolders(userId: string) {
  return prisma.noteFolder.findMany({
    where: { userId },
    select: folderFields,
    orderBy: [{ createdAt: 'asc' }, { id: 'asc' }],
  })
}

export async function createFolder(userId: string, input: FolderInput) {
  await checkNameIsFree(userId, input.name)
  return prisma.noteFolder.create({
    data: { ...input, userId },
    select: folderFields,
  })
}

export async function updateFolder(
  userId: string,
  id: string,
  input: FolderInput,
) {
  await checkNameIsFree(userId, input.name, id)
  return prisma.noteFolder.update({
    where: { id, userId },
    data: input,
    select: folderFields,
  })
}

/** Its notes stay, without a folder. */
export async function deleteFolder(userId: string, id: string) {
  await prisma.noteFolder.delete({ where: { id, userId } })
}

/** "work" and "Work" count as the same name. */
async function checkNameIsFree(userId: string, name: string, ownId?: string) {
  const others = await prisma.noteFolder.findMany({
    where: { userId, id: { not: ownId } },
    select: { name: true },
  })
  if (others.some((other) => other.name.toLowerCase() === name.toLowerCase())) {
    throw new HttpError(
      409,
      'FOLDER_NAME_TAKEN',
      'You already have a folder with this name.',
    )
  }
}

/** Last changed first. Without the content, because notes can be long. */
export async function listNotes(userId: string, search?: string) {
  const notes = await prisma.note.findMany({
    where: { userId, ...(search && { OR: matches(search) }) },
    select: { ...noteFields, text: true },
    orderBy: [{ updatedAt: 'desc' }, { id: 'desc' }],
  })
  return notes.map(({ text, ...note }) => ({
    ...withItemIds(note),
    preview: text.trim().slice(0, previewLength),
  }))
}

function matches(search: string): Prisma.NoteWhereInput[] {
  // In a database search, % and _ stand for any text
  const contains = search.replace(/[\\%_]/g, '\\$&')
  return [
    { title: { contains, mode: 'insensitive' } },
    { text: { contains, mode: 'insensitive' } },
  ]
}

export async function getNote(userId: string, id: string) {
  const note = await prisma.note.findUniqueOrThrow({
    where: { id, userId },
    select: { ...noteFields, content: true },
  })
  return withItemIds(note)
}

/** Answers without the content: the editor already has it, maybe a newer one. */
export async function createNote(userId: string, input: NewNoteInput) {
  await checkOwnsLinks(userId, input)
  const { itemIds = [], content, ...fields } = input
  const note = await prisma.note.create({
    data: {
      ...fields,
      ...contentData(content),
      userId,
      items: { connect: itemIds.map((id) => ({ id })) },
    },
    select: noteFields,
  })
  return withItemIds(note)
}

/** Fields that are not in the input stay as they are. */
export async function updateNote(userId: string, id: string, input: NoteInput) {
  await checkOwnsLinks(userId, input)
  const { itemIds, content, ...fields } = input
  const note = await prisma.note.update({
    where: { id, userId },
    data: {
      ...fields,
      ...contentData(content),
      items: itemIds && { set: itemIds.map((itemId) => ({ id: itemId })) },
    },
    select: noteFields,
  })
  return withItemIds(note)
}

export async function deleteNote(userId: string, id: string) {
  await prisma.note.delete({ where: { id, userId } })
}

/** The text column always follows the content. */
function contentData(content: NoteInput['content']) {
  if (content === undefined) return {}
  if (content === null) return { content: Prisma.DbNull, text: '' }
  return { content, text: plainText(content) }
}

/** Without this, a user could link a note to a folder or item of someone else. */
async function checkOwnsLinks(
  userId: string,
  { folderId, itemIds }: NoteInput,
) {
  if (folderId) {
    const owned = await prisma.noteFolder.count({
      where: { userId, id: folderId },
    })
    if (!owned) {
      throw new HttpError(400, 'UNKNOWN_FOLDER', 'This folder does not exist.')
    }
  }
  if (itemIds?.length) {
    const owned = await prisma.knowledgeItem.count({
      where: { userId, id: { in: itemIds } },
    })
    if (owned !== itemIds.length) {
      throw new HttpError(400, 'UNKNOWN_ITEM', 'This item does not exist.')
    }
  }
}
