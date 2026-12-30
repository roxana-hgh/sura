import { api, errorStatus } from '@/lib/api'
import type { FolderValues } from '../schemas/folder.schema'
import type { Note, NoteChanges, NoteFolder, NoteSummary } from './notes'

export async function getNotes(search: string) {
  const params = search ? { search } : undefined
  return (await api.get<NoteSummary[]>('/notes', { params })).data
}

export async function getNote(id: string) {
  return (await api.get<Note>(`/notes/${id}`)).data
}

export async function createNote(id: string, note: NoteChanges) {
  await api.post('/notes', { ...note, id })
}

export async function updateNote(id: string, changes: NoteChanges) {
  await api.patch(`/notes/${id}`, changes)
}

export function deleteNote(id: string) {
  return remove(`/notes/${id}`)
}

export async function getFolders() {
  return (await api.get<NoteFolder[]>('/notes/folders')).data
}

export async function createFolder(input: FolderValues) {
  return (await api.post<NoteFolder>('/notes/folders', input)).data
}

export async function updateFolder(id: string, input: FolderValues) {
  await api.put(`/notes/folders/${id}`, input)
}

export function deleteFolder(id: string) {
  return remove(`/notes/folders/${id}`)
}

async function remove(path: string) {
  try {
    await api.delete(path)
  } catch (error) {
    // Already deleted, for example in another tab: that is what we wanted
    if (errorStatus(error) !== 404) throw error
  }
}
