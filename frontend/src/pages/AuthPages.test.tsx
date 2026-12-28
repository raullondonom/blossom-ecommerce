import { screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import MockAdapter from 'axios-mock-adapter'
import { api } from '../api/client'
import { renderApp, sessionOf } from '../test/renderApp'

const server = new MockAdapter(api)
afterEach(() => server.reset())

async function fillAndSend(button: string, values: Record<string, string>) {
  for (const [label, value] of Object.entries(values)) {
    await userEvent.type(screen.getByLabelText(label), value)
  }
  await userEvent.click(screen.getByRole('button', { name: button }))
}

test('login explains the expired session, shows a rejection and then opens the catalog', async () => {
  renderApp('/login', { auth: { session: null, expired: true } })
  expect(screen.getByText(/session has expired/)).toBeInTheDocument()

  server.onPost('/auth/login').replyOnce(401, { detail: 'Invalid email or password' })
  await fillAndSend('Log in', { Email: 'ana@example.com', Password: 'secret123' })
  expect(await screen.findByText('Invalid email or password')).toBeInTheDocument()

  server.onPost('/auth/login', { email: 'ana@example.com', password: 'secret123' }).reply(200, sessionOf('Ana'))
  await userEvent.click(screen.getByRole('button', { name: 'Log in' }))
  expect(await screen.findByRole('heading', { name: 'Product list' })).toBeInTheDocument()
})

test('registration checks the fields before sending and shows the errors of the API', async () => {
  renderApp('/register')
  await fillAndSend('Sign up', { Name: '   ', Email: 'ana', Password: 'short' })
  expect(screen.getByText('Enter your name')).toBeInTheDocument()
  expect(screen.getByLabelText('Name')).toHaveFocus()
  expect(server.history).toHaveLength(0)

  server.onPost('/auth/register').replyOnce(400, { detail: 'Validation failed', errors: { email: 'is not allowed' } })
  await fillAndSend('Sign up', { Name: 'Ana', Email: '@example.com', Password: '-password' })
  expect(await screen.findByText('is not allowed')).toBeInTheDocument()

  server.onPost('/auth/register').networkErrorOnce()
  await userEvent.click(screen.getByRole('button', { name: 'Sign up' }))
  expect(await screen.findByText(/server cannot be reached/)).toBeInTheDocument()
})
