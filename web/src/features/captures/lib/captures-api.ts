import { api, remove } from '@/lib/api'

/** A text in the Inbox, exactly as the user wrote it */
export type Capture = {
  id: string
  text: string
  createdAt: string
}

/** The same limit as in the API */
export const maxCaptureLength = 10_000

export async function getCaptures() {
  return (await api.get<Capture[]>('/captures')).data
}

export async function createCapture(input: { id: string; text: string }) {
  return (await api.post<Capture>('/captures', input)).data
}

export function deleteCapture(id: string) {
  return remove(`/captures/${id}`)
}
