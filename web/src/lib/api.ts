import axios from 'axios'

// Same origin, so the session cookie is sent. In development, Vite sends /api
// to the API.
export const api = axios.create({ baseURL: '/api', timeout: 15_000 })

/** The code from the API, for example "NOT_FOUND" */
export function errorCode(error: unknown): unknown {
  return axios.isAxiosError(error) ? error.response?.data?.code : undefined
}

/** The HTTP status of a failed request. Undefined when there was no answer. */
export function errorStatus(error: unknown) {
  return axios.isAxiosError(error) ? error.response?.status : undefined
}

/** The page of a record that does not exist. 400: its id is not a real one. */
export function isMissing(error: unknown) {
  const status = errorStatus(error)
  return status === 404 || status === 400
}

/** Deletes a record of the user */
export async function remove(path: string) {
  try {
    await api.delete(path)
  } catch (error) {
    // Already deleted, for example in another tab: that is what we wanted
    if (errorStatus(error) !== 404) throw error
  }
}
