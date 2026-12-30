import { useQuery } from '@tanstack/react-query'
import { useLocation, useNavigate } from 'react-router'
import { errorStatus } from '@/lib/api'
import type { Note } from '../lib/notes'
import * as notesApi from '../lib/notes-api'
import { useNotesKey } from './use-notes'

/** What a new note starts with. It travels in the state of the page address. */
type NewNote = Pick<Note, 'folderId' | 'itemIds' | 'topicIds'>

// Made in this tab and never opened yet, so there is no need to ask the API
const freshIds = new Set<string>()

/** Opens an empty note. It is saved once something is written in it. */
export function useNewNote() {
  const navigate = useNavigate()

  return ({
    folderId = null,
    itemIds = [],
    topicIds = [],
  }: Partial<NewNote> = {}) => {
    const id = crypto.randomUUID()
    const newNote: NewNote = { folderId, itemIds, topicIds }
    freshIds.add(id)
    void navigate(`/notes/${id}`, { state: { newNote } })
  }
}

/** Loads one note. isNew: it is not in the API yet. */
export function useNote(id: string) {
  const key = useNotesKey()
  const newNote = (useLocation().state as { newNote?: NewNote } | null)?.newNote

  return useQuery({
    queryKey: [...key, 'note', id],
    queryFn: async () => {
      const blank = newNote && { id, title: '', content: null, ...newNote }
      if (blank && freshIds.delete(id)) return { note: blank, isNew: true }
      try {
        return { note: await notesApi.getNote(id), isNew: false }
      } catch (error) {
        // The page was reloaded before anything was written
        if (blank && errorStatus(error) === 404) {
          return { note: blank, isNew: true }
        }
        throw error
      }
    },
    // While it is open the editor has the newest text, so never load it again.
    // Opening it later always starts with a fresh copy.
    staleTime: Infinity,
    gcTime: 0,
  })
}
