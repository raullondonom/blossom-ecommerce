import type { Session } from '../types/api'
import type { AuthState } from './authSlice'
import type { AppStore } from './index'

const KEY = 'blossom.session'

/** Reads the saved session. A damaged value or a blocked storage counts as no session. */
export function loadAuth(): AuthState {
  let saved: Partial<Session> | null = null
  try {
    saved = JSON.parse(localStorage.getItem(KEY) ?? 'null')
  } catch {
    return { session: null, expired: false }
  }
  if (!saved?.token || !saved.expiresAt || !saved.user) {
    return { session: null, expired: false }
  }
  const active = Date.parse(saved.expiresAt) > Date.now()
  return { session: active ? (saved as Session) : null, expired: !active }
}

/** Saves the session now and every time it changes. */
export function persistSession(store: AppStore) {
  let saved: Session | null | undefined
  const save = () => {
    const { session } = store.getState().auth
    if (session === saved) return
    saved = session
    try {
      if (session) localStorage.setItem(KEY, JSON.stringify(session))
      else localStorage.removeItem(KEY)
    } catch {
      // Without storage the application still works, but a reload ends the session.
    }
  }
  save()
  return store.subscribe(save)
}
