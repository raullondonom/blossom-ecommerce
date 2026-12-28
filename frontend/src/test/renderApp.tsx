import { render } from '@testing-library/react'
import { Provider } from 'react-redux'
import { MemoryRouter } from 'react-router-dom'
import App from '../App'
import { makeStore, type RootState } from '../store'
import type { Session } from '../types/api'

/** Session that is still valid for one hour. */
export function sessionOf(name: string): Session {
  return {
    token: `token-of-${name}`,
    expiresAt: new Date(Date.now() + 3_600_000).toISOString(),
    user: { id: 1, name, email: `${name}@example.com`.toLowerCase(), role: 'CUSTOMER' },
  }
}

/** Opens the whole application on a path, with its own store. */
export function renderApp(path: string, state?: Partial<RootState>) {
  const store = makeStore(state)
  render(
    <Provider store={store}>
      <MemoryRouter initialEntries={[path]}>
        <App />
      </MemoryRouter>
    </Provider>,
  )
  return store
}
