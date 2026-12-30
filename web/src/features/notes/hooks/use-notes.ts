import {
  keepPreviousData,
  useMutation,
  useQuery,
  useQueryClient,
} from '@tanstack/react-query'
import { useCurrentUser } from '@/features/auth/hooks/use-current-user'
import * as notesApi from '../lib/notes-api'
import type { FolderValues } from '../schemas/folder.schema'

// The user id is part of the key, as in the knowledge feature
export function useNotesKey() {
  return ['notes', useCurrentUser().id]
}

/** The list of notes, with only the first words of each */
export function useNotes(search = '') {
  const key = useNotesKey()
  return useQuery({
    queryKey: [...key, 'list', search],
    queryFn: () => notesApi.getNotes(search),
    // The old results stay while the next ones load
    placeholderData: keepPreviousData,
  })
}

export function useFolders() {
  const key = useNotesKey()
  return useQuery({
    queryKey: [...key, 'folders'],
    queryFn: notesApi.getFolders,
  })
}

/** Everything that changes folders. Each function rejects when it fails. */
export function useFolderActions() {
  const queryClient = useQueryClient()
  const key = useNotesKey()
  const reload = () =>
    Promise.all([
      queryClient.invalidateQueries({ queryKey: [...key, 'folders'] }),
      queryClient.invalidateQueries({ queryKey: [...key, 'list'] }),
    ])

  const { mutateAsync: run } = useMutation({
    mutationFn: (action: () => Promise<unknown>) => action(),
    onSuccess: reload,
    onError: () => void reload(),
  })

  return {
    /** Returns the id of the new folder */
    async addFolder(values: FolderValues) {
      let id = ''
      await run(async () => {
        id = (await notesApi.createFolder(values)).id
      })
      return id
    },
    async updateFolder(id: string, values: FolderValues) {
      await run(() => notesApi.updateFolder(id, values))
    },
    async deleteFolder(id: string) {
      await run(() => notesApi.deleteFolder(id))
    },
  }
}
