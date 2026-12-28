import { sessionOf } from '../test/renderApp'
import { logout, sessionStarted } from './authSlice'
import { makeStore } from './index'
import { loadAuth, persistSession } from './sessionStorage'

const KEY = 'blossom.session'

afterEach(() => localStorage.clear())

test('the session survives a reload until logout', () => {
  const store = makeStore()
  persistSession(store)

  store.dispatch(sessionStarted(sessionOf('Ana')))
  expect(loadAuth().session?.user.name).toBe('Ana')

  store.dispatch(logout())
  expect(localStorage.getItem(KEY)).toBeNull()
})

test('an expired or damaged session is not restored', () => {
  localStorage.setItem(KEY, JSON.stringify({ ...sessionOf('Ana'), expiresAt: '2020-01-01T00:00:00Z' }))
  expect(loadAuth()).toEqual({ session: null, expired: true })

  for (const damaged of ['{"token":', '5', '{"token":"only"}']) {
    localStorage.setItem(KEY, damaged)
    expect(loadAuth()).toEqual({ session: null, expired: false })
  }
})
