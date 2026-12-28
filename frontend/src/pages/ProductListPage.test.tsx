import { screen, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import MockAdapter from 'axios-mock-adapter'
import { api } from '../api/client'
import { renderApp } from '../test/renderApp'
import type { Product } from '../types/api'

const server = new MockAdapter(api)
afterEach(() => server.reset())

const mug: Product = {
  id: 1, type: 'PHYSICAL', name: 'Ceramic Mug', description: null, price: 9.9, category: 'HOME', weightKg: 0.38, stock: 0,
}
const editor: Product = {
  id: 2, type: 'DIGITAL', name: 'Photo Editor', description: null, price: 1049, category: 'SOFTWARE', weightKg: null, stock: null,
}

/** Answers with one product per page, like a catalog of two pages. */
function serveTwoPages() {
  server.onGet('/products').reply(({ params }) => [
    200,
    {
      content: [mug, editor].slice(params.page, params.page + 1),
      page: { size: 1, number: params.page, totalElements: 2, totalPages: 2 },
    },
  ])
}

test('shows price and availability, and moves between pages', async () => {
  serveTwoPages()
  renderApp('/')

  const first = within(await screen.findByRole('link', { name: /Ceramic Mug/ }))
  expect(first.getByText('$9.90')).toBeInTheDocument()
  expect(first.getByText('Sold out')).toBeInTheDocument()

  await userEvent.click(screen.getByRole('link', { name: 'Go to page 2' }))
  const second = within(await screen.findByRole('link', { name: /Photo Editor/ }))
  expect(second.getByText('$1,049.00')).toBeInTheDocument()
  expect(second.getByText('Digital download')).toBeInTheDocument()
})

test('a page that no longer exists opens the last one', async () => {
  serveTwoPages()
  renderApp('/?page=9')

  expect(await screen.findByRole('link', { name: /Photo Editor/ })).toBeInTheDocument()
})
