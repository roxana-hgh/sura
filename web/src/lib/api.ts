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
