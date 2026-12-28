import { act, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { sessionStarted } from './store/authSlice'
import { renderApp, sessionOf } from './test/renderApp'

test('a private page asks for login and returns after it', async () => {
  const store = renderApp('/orders')
  expect(screen.getByRole('heading', { name: 'Log in' })).toBeInTheDocument()

  await userEvent.click(screen.getByRole('link', { name: 'Create an account' }))
  act(() => {
    store.dispatch(sessionStarted(sessionOf('Ana')))
  })
  expect(await screen.findByRole('heading', { name: 'Order history' })).toBeInTheDocument()
  expect(screen.getByText('Ana')).toBeInTheDocument()

  await userEvent.click(screen.getByRole('button', { name: 'Log out' }))
  expect(await screen.findByRole('heading', { name: 'Log in' })).toBeInTheDocument()
  expect(screen.queryByRole('link', { name: 'Orders' })).not.toBeInTheDocument()
})
