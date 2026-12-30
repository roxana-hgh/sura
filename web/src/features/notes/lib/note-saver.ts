import { errorStatus } from '@/lib/api'
import { isTooLong } from '@/lib/rich-text'
import type { NoteChanges } from './notes'
import * as notesApi from './notes-api'

/** The same limit as in the API */
const maxLength = 200_000
/** Saves after this pause in typing */
const delay = 800

export type SaveStatus = 'idle' | 'saving' | 'saved' | 'failed' | 'tooLong'

type Options = {
  id: string
  /** Set for a new note, which the API does not know before its first save */
  newNote: NoteChanges | null
  onSaved: () => void
}

/**
 * Saves one note while the user types. It collects the changes, sends them one
 * request at a time, and keeps what could not be saved for the next try.
 */
export class NoteSaver {
  private changes: NoteChanges = {}
  /** The folder and links of a new note. They go along with the first change. */
  private initial: NoteChanges
  private timer: number | undefined
  private running: Promise<void> | undefined
  private exists: boolean
  private listeners = new Set<() => void>()
  private readonly options: Options
  status: SaveStatus = 'idle'

  constructor(options: Options) {
    this.options = options
    this.initial = options.newNote ?? {}
    this.exists = options.newNote === null
  }

  // Arrow functions, because useSyncExternalStore calls them on their own
  subscribe = (listener: () => void) => {
    this.listeners.add(listener)
    return () => {
      this.listeners.delete(listener)
    }
  }
  getStatus = () => this.status

  get isDirty() {
    return this.running !== undefined || this.hasChanges
  }

  private get hasChanges() {
    return Object.keys(this.changes).length > 0
  }

  change(changes: NoteChanges) {
    Object.assign(this.changes, this.initial, changes)
    this.initial = {}
    this.setStatus('saving')
    window.clearTimeout(this.timer)
    this.timer = window.setTimeout(() => void this.flush(), delay)
  }

  /** Saves now. True when nothing is left to save. */
  async flush() {
    window.clearTimeout(this.timer)
    this.running ??= this.saveAll().finally(() => {
      this.running = undefined
    })
    await this.running
    return !this.isDirty
  }

  /** Deletes the note, also when it was never saved. */
  async delete() {
    window.clearTimeout(this.timer)
    this.changes = {}
    await this.running
    if (this.exists) await notesApi.deleteNote(this.options.id)
    this.options.onSaved()
  }

  private async saveAll() {
    // More can be typed while a request is on its way
    while (this.hasChanges) {
      const sent = this.changes
      if (sent.content && isTooLong(sent.content, maxLength)) {
        this.setStatus('tooLong')
        return
      }
      this.changes = {}
      this.setStatus('saving')
      try {
        await this.send(sent)
      } catch {
        // What was typed in the meantime is newer
        this.changes = { ...sent, ...this.changes }
        this.setStatus('failed')
        return
      }
      this.options.onSaved()
      if (!this.hasChanges) this.setStatus('saved')
    }
  }

  private async send(changes: NoteChanges) {
    try {
      await this.request(changes)
    } catch (error) {
      const { folderId, itemIds, topicIds, ...text } = changes
      const hasLinks = [folderId, itemIds, topicIds].some(
        (link) => link !== undefined,
      )
      if (errorStatus(error) !== 400 || !hasLinks) throw error
      // The folder or a linked record was deleted in the meantime, for example in
      // another tab. That must never stop the text from being saved.
      await this.request(text)
    }
  }

  private async request(changes: NoteChanges) {
    const { id } = this.options
    if (!this.exists) {
      try {
        await notesApi.createNote(id, changes)
        this.exists = true
        return
      } catch (error) {
        // 409: an earlier try did arrive, only its answer was lost
        if (errorStatus(error) !== 409) throw error
        this.exists = true
      }
    }
    await notesApi.updateNote(id, changes)
  }

  private setStatus(status: SaveStatus) {
    if (this.status === status) return
    this.status = status
    this.listeners.forEach((listener) => listener())
  }
}
