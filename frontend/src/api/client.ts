import axios, { isAxiosError } from 'axios'

interface SessionBridge {
  getToken: () => string | undefined
  onRejected: () => void
}

let session: SessionBridge = { getToken: () => undefined, onRejected: () => undefined }

/** Connects the client to the store. The store calls it, so there is no circular import. */
export function connectSession(bridge: SessionBridge) {
  session = bridge
}

export const api = axios.create({
  baseURL: import.meta.env.VITE_API_URL ?? 'http://localhost:8080/api',
  timeout: 10_000,
})

/** Sends the token only to private paths: the API rejects an expired token even on public ones. */
api.interceptors.request.use((config) => {
  const token = session.getToken()
  if (token && config.url?.startsWith('/orders')) {
    config.headers.set('Authorization', `Bearer ${token}`)
  }
  return config
})

/** Ends the session when the API rejects its token. A failed login sends no token, so it is not affected. */
api.interceptors.response.use(undefined, (error: unknown) => {
  if (isAxiosError(error) && error.response?.status === 401) {
    const sent = error.config?.headers.get('Authorization')
    // A late answer to an old token must not end a newer session.
    if (sent && sent === `Bearer ${session.getToken()}`) {
      session.onRejected()
    }
  }
  return Promise.reject(error)
})
