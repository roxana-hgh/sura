import { z } from 'zod'
import { richTextSchema } from '../../lib/rich-text.js'

export const idSchema = z.uuid()

export const folderSchema = z.object({
  name: z.string().trim().min(1).max(60),
})

export const listSchema = z.object({
  search: z.string().trim().max(200).optional(),
})

// Ids of linked records, without duplicates
const linksSchema = z
  .array(idSchema)
  .max(200)
  .transform((ids) => [...new Set(ids)])

// Every field is optional: a new note may be empty, and saving while typing
// sends only what changed. null empties the content or takes the note out of
// its folder.
export const noteSchema = z.object({
  title: z.string().trim().max(200).optional(),
  content: richTextSchema(200_000).nullable().optional(),
  folderId: idSchema.nullable().optional(),
  itemIds: linksSchema.optional(),
  topicIds: linksSchema.optional(),
})

// The web app chooses the id before the first save. When the answer of that save
// gets lost, trying again cannot make a second note.
export const newNoteSchema = noteSchema.extend({ id: idSchema })

export type FolderInput = z.infer<typeof folderSchema>
export type NoteInput = z.infer<typeof noteSchema>
export type NewNoteInput = z.infer<typeof newNoteSchema>
