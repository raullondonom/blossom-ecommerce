import { createSlice, type PayloadAction } from '@reduxjs/toolkit'
import type { Session } from '../types/api'

export interface AuthState {
  session: Session | null
  /** True when the session ended by itself, so the login screen can explain it. */
  expired: boolean
}

const initialState: AuthState = { session: null, expired: false }

const authSlice = createSlice({
  name: 'auth',
  initialState,
  reducers: {
    sessionStarted: (_, { payload }: PayloadAction<Session>): AuthState => ({ session: payload, expired: false }),
    sessionExpired: (): AuthState => ({ session: null, expired: true }),
    logout: () => initialState,
  },
})

export const { sessionStarted, sessionExpired, logout } = authSlice.actions
export default authSlice.reducer
