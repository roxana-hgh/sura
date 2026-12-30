import { useEffect, useState, useSyncExternalStore } from 'react'
import { useQueryClient } from '@tanstack/react-query'
import { useBlocker } from 'react-router'
import { NoteSaver } from '../lib/note-saver'
import type { Note } from '../lib/notes'
import { useNotesKey } from './use-notes'

/**
 * Saves a note while it is open, and also before the user leaves the page.
 * blocker: set when leaving was stopped because saving failed.
 */
export function useNoteSaver(note: Note, isNew: boolean) {
  const queryClient = useQueryClient()
  const key = useNotesKey()
  const [saver] = useState(
    () =>
      new NoteSaver({
        id: note.id,
        newNote: isNew
          ? {
              folderId: note.folderId,
              itemIds: note.itemIds,
              topicIds: note.topicIds,
            }
          : null,
        onSaved: () =>
          void queryClient.invalidateQueries({ queryKey: [...key, 'list'] }),
      }),
  )
  const status = useSyncExternalStore(saver.subscribe, saver.getStatus)

  const blocker = useBlocker(
    ({ currentLocation, nextLocation }) =>
      saver.isDirty && currentLocation.pathname !== nextLocation.pathname,
  )

  // Save the last words first, then go on to the next page
  useEffect(() => {
    if (blocker.state !== 'blocked') return
    let cancelled = false
    void saver.flush().then((done) => {
      if (done && !cancelled) blocker.proceed()
    })
    return () => {
      cancelled = true
    }
  }, [blocker, saver])

  useEffect(() => {
    // Phones can stop a page in the background without any other sign
    const save = () => {
      if (document.visibilityState === 'hidden') void saver.flush()
    }
    const retry = () => {
      if (saver.status === 'failed') void saver.flush()
    }
    const warn = (event: BeforeUnloadEvent) => {
      if (!saver.isDirty) return
      void saver.flush()
      event.preventDefault()
    }
    document.addEventListener('visibilitychange', save)
    window.addEventListener('online', retry)
    window.addEventListener('beforeunload', warn)
    return () => {
      document.removeEventListener('visibilitychange', save)
      window.removeEventListener('online', retry)
      window.removeEventListener('beforeunload', warn)
    }
  }, [saver])

  return { saver, status, blocker }
}
