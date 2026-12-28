import MockAdapter from 'axios-mock-adapter'
import { makeStore } from '../store'
import { sessionStarted } from '../store/authSlice'
import { sessionOf } from '../test/renderApp'
import { api } from './client'

const server = new MockAdapter(api)
const signedIn = () => makeStore({ auth: { session: sessionOf('Ana'), expired: false } })

afterEach(() => server.reset())

test('only private requests carry the token', async () => {
  signedIn()
  server.onAny().reply(200)

  await api.get('/products')
  await api.get('/orders')

  expect(server.history.map((request) => request.headers?.Authorization)).toEqual([undefined, 'Bearer token-of-Ana'])
})

test('a rejected token ends the session, but a failed login does not', async () => {
  const store = signedIn()
  server.onAny().reply(401)

  await expect(api.post('/auth/login')).rejects.toThrow()
  expect(store.getState().auth.session).not.toBeNull()

  await expect(api.get('/orders')).rejects.toThrow()
  expect(store.getState().auth).toEqual({ session: null, expired: true })
})

test('a late rejection of an old token keeps the new session', async () => {
  const store = signedIn()
  server.onGet('/orders').reply(() => {
    store.dispatch(sessionStarted(sessionOf('Luis')))
    return [401]
  })

  await expect(api.get('/orders')).rejects.toThrow()
  expect(store.getState().auth.session?.user.name).toBe('Luis')
})
