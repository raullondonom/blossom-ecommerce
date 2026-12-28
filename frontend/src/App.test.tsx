import { act, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import MockAdapter from 'axios-mock-adapter'
import { api } from './api/client'
import { sessionStarted } from './store/authSlice'
import { renderApp, sessionOf } from './test/renderApp'

test('a private page asks for login and returns after it', async () => {
  new MockAdapter(api).onGet('/orders').reply(200, [])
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

test('an unknown address leads back to the catalog', () => {
  renderApp('/nothing-here')

  expect(screen.getByRole('heading', { name: 'Page not found' })).toBeInTheDocument()
  expect(screen.getByRole('link', { name: 'See products' })).toHaveAttribute('href', '/')
})
