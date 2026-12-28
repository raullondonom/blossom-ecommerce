import { screen, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import MockAdapter from 'axios-mock-adapter'
import { api } from '../api/client'
import { editor, mug } from '../test/products'
import { renderApp } from '../test/renderApp'

const server = new MockAdapter(api)
afterEach(() => server.reset())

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
  expect(screen.getByRole('status')).toHaveTextContent('2 products')

  await userEvent.click(screen.getByRole('link', { name: 'Go to page 2' }))
  const second = within(await screen.findByRole('link', { name: /Photo Editor/ }))
  expect(second.getByText('$1,049.00')).toBeInTheDocument()
  expect(second.getByText('Digital download')).toBeInTheDocument()
})

test('warns when only a few units are left', async () => {
  const content = [{ ...mug, stock: 5 }, { ...mug, id: 3, stock: 6 }]
  server.onGet('/products').reply(200, { content, page: { size: 12, number: 0, totalElements: 2, totalPages: 1 } })
  renderApp('/')

  const [few, enough] = await screen.findAllByRole('link', { name: /Ceramic Mug/ })
  expect(few).toHaveTextContent('Only 5 left')
  expect(enough).toHaveTextContent('In stock')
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
  await userEvent.type(screen.getByLabelText('Min price'), '5')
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

  await userEvent.type(await screen.findByLabelText('Min price'), '50')
  await userEvent.type(screen.getByLabelText('Max price'), '9.5{Enter}')

  expect(screen.getByRole('alert')).toHaveTextContent('Must not be lower than the minimum')
  expect(server.history.get).toHaveLength(1)
})

test('can try again after a failure, and explains a search without results', async () => {
  const empty = { content: [], page: { size: 12, number: 0, totalElements: 0, totalPages: 0 } }
  server.onGet('/products').networkErrorOnce().onGet('/products').reply(200, empty)
  renderApp('/?name=boat')
  expect(screen.getByRole('progressbar', { name: 'Loading' })).toBeInTheDocument()

  await userEvent.click(await screen.findByRole('button', { name: 'Try again' }))
  expect(await screen.findByText('No products match your search.')).toBeInTheDocument()

  await userEvent.click(screen.getByRole('button', { name: 'Clear' }))
  expect(await screen.findByText('There are no products yet.')).toBeInTheDocument()
})
