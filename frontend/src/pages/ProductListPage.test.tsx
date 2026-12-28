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

test('filters from the first page, keeps them when the page changes and clears them', async () => {
  serveTwoPages()
  renderApp('/?page=2')
  const lastSearch = () => server.history.get.at(-1)?.params

  await userEvent.type(await screen.findByLabelText('Name'), ' mug ')
  await userEvent.type(screen.getByLabelText('Minimum price'), '5')
  await userEvent.selectOptions(screen.getByLabelText('Category'), 'Home')
  expect(lastSearch()).toEqual({ name: 'mug', category: 'HOME', minPrice: '5', page: 0 })

  await userEvent.click(await screen.findByRole('link', { name: 'Go to page 2' }))
  expect(lastSearch()).toEqual({ name: 'mug', category: 'HOME', minPrice: '5', page: 1 })

  await userEvent.click(screen.getByRole('button', { name: 'Clear' }))
  expect(lastSearch()).toEqual({ page: 0 })
  expect(screen.getByLabelText('Name')).toHaveValue('')
})

test('does not search with a minimum price above the maximum', async () => {
  serveTwoPages()
  renderApp('/')

  await userEvent.type(await screen.findByLabelText('Minimum price'), '50')
  await userEvent.type(screen.getByLabelText('Maximum price'), '9.5{Enter}')

  expect(screen.getByRole('alert')).toHaveTextContent('Must not be lower than the minimum')
  expect(server.history.get).toHaveLength(1)
})
