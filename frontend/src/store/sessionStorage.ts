import type { Session } from '../types/api'
import type { AuthState } from './authSlice'
import type { AppStore } from './index'
import { persist, readSaved } from './storage'

export const SESSION_KEY = 'blossom.session'

/** Restores the session, unless it is damaged or has expired. */
export function loadAuth(): AuthState {
  const saved = readSaved(SESSION_KEY) as Partial<Session> | null
  if (!saved?.token || !saved.expiresAt || !saved.user) {
    return { session: null, expired: false }
  }
  const active = Date.parse(saved.expiresAt) > Date.now()
  return { session: active ? (saved as Session) : null, expired: !active }
}

export function persistSession(store: AppStore) {
  return persist(store, SESSION_KEY, (state) => state.auth.session)
}
