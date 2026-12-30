import type { RichTextNode } from '@/lib/rich-text'

export type NoteFolder = { id: string; name: string }

type NoteBase = {
  id: string
  /** Can be empty */
  title: string
  folderId: string | null
  /** The linked knowledge items */
  itemIds: string[]
  /** The linked grammar topics */
  topicIds: string[]
}

/** In the list: only the first words of the text */
export type NoteSummary = NoteBase & { preview: string; updatedAt: string }

export type Note = NoteBase & { content: RichTextNode | null }

/** What saving sends: only the fields that changed */
export type NoteChanges = Partial<Omit<Note, 'id'>>

/** Filter value for notes without a folder */
export const noFolder = 'none'
