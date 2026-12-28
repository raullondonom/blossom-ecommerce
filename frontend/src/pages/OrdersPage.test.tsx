import { screen, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import MockAdapter from 'axios-mock-adapter'
import { api } from '../api/client'
import { emptyCart } from '../store/cartSlice'
import { order } from '../test/orders'
import { editor } from '../test/products'
import { renderApp, sessionOf } from '../test/renderApp'

const server = new MockAdapter(api)
afterEach(() => server.reset())

const auth = { session: sessionOf('Ana'), expired: false }

test('shows each order with its prices and the download of digital products', async () => {
  server.onGet('/orders').replyOnce(200, [order, { ...order, id: 3 }])
  server.onGet('/orders').reply(() => new Promise(() => {}))
  renderApp('/orders', { auth })

  const newest = within((await screen.findAllByRole('article'))[0])
  expect(newest.getByRole('heading', { name: 'Order #7' })).toBeInTheDocument()
  expect(newest.getByText('2 × $10.40')).toBeInTheDocument()
  expect(newest.getByText('Total: $1,069.80')).toBeInTheDocument()
  expect(newest.getByRole('link', { name: 'Download Photo Editor' })).toHaveAttribute('href', order.items[1].downloadUrl)
  expect(newest.getAllByText('Download')).toHaveLength(1)

  await userEvent.click(screen.getByRole('link', { name: 'Products' }))
  await userEvent.click(screen.getByRole('link', { name: 'Orders' }))
  expect(screen.getAllByRole('article')).toHaveLength(2)
  expect(screen.queryByRole('progressbar')).not.toBeInTheDocument()
})

test('explains an empty history and a failed one', async () => {
  server.onGet('/orders').replyOnce(200, []).onGet('/orders').reply(500)
  renderApp('/orders', { auth })
  expect(await screen.findByText('You have no orders yet.')).toBeInTheDocument()

  renderApp('/orders', { auth })
  expect(await screen.findByRole('alert')).toHaveTextContent('Something went wrong')
})

test('shows a new order once when the history opens before the purchase ends', async () => {
  server.onGet('/products/2').reply(200, editor)
  server.onGet('/orders').replyOnce(200, [order]).onGet('/orders').reply(500)
  server.onPost('/orders').reply(() => new Promise((resolve) => setTimeout(() => resolve([201, order]), 200)))
  renderApp('/cart', { auth, cart: { ...emptyCart, items: [{ product: editor, quantity: 1 }] } })

  await userEvent.click(screen.getByRole('button', { name: 'Place order' }))
  await userEvent.click(screen.getByRole('link', { name: 'Orders' }))
  expect(await screen.findByRole('heading', { name: 'Order #7' })).toBeInTheDocument()

  expect(await screen.findByText('Order #7 placed. Total: $1,069.80')).toBeInTheDocument()
  expect(screen.getAllByRole('article')).toHaveLength(1)
})
