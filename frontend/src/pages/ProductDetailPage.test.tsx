import { screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import MockAdapter from 'axios-mock-adapter'
import { api } from '../api/client'
import { mug } from '../test/products'
import { renderApp } from '../test/renderApp'

const server = new MockAdapter(api)
afterEach(() => server.reset())

test('shows a product from the top and returns to the same search', async () => {
  server.onGet('/products').reply(200, { content: [mug], page: { size: 12, number: 0, totalElements: 1, totalPages: 1 } })
  server.onGet('/products/1').reply(200, mug)
  renderApp('/?category=HOME')

  await userEvent.click(await screen.findByRole('link', { name: /Ceramic Mug/ }))
  expect(await screen.findByRole('heading', { level: 1, name: 'Ceramic Mug' })).toBeInTheDocument()
  expect(document.title).toBe('Ceramic Mug | Blossom Shop')
  expect(screen.getByText('Weight: 0.38 kg')).toBeInTheDocument()
  expect(window.scrollTo).toHaveBeenCalledWith(0, 0)

  await userEvent.click(screen.getByRole('link', { name: 'Back to products' }))
  expect(await screen.findByLabelText('Category')).toHaveValue('HOME')
})

test('explains that a product does not exist', async () => {
  server.onGet('/products/99').reply(404, { detail: 'Product 99 not found' })
  renderApp('/products/99')

  expect(await screen.findByRole('alert')).toHaveTextContent('Product 99 not found')
  expect(screen.queryByRole('button', { name: 'Try again' })).not.toBeInTheDocument()
})

test('does not ask the API for an id that is not a number', () => {
  renderApp('/products/abc')

  expect(screen.getByRole('heading', { name: 'Product not found' })).toBeInTheDocument()
  expect(server.history.get).toHaveLength(0)
})
