import { act, configure, screen, waitFor } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import MockAdapter from 'axios-mock-adapter'
import { api } from '../api/client'
import { sessionStarted } from '../store/authSlice'
import { type CartItem, emptyCart } from '../store/cartSlice'
import { order } from '../test/orders'
import { editor, mug } from '../test/products'
import { renderApp, sessionOf } from '../test/renderApp'

const server = new MockAdapter(api)
afterEach(() => {
  server.reset()
  configure({ reactStrictMode: false })
})

const twoMugs = { product: { ...mug, stock: 2 }, quantity: 2 }
const cartWith = (...items: CartItem[]) => ({ ...emptyCart, items })

test('adds up to the stock, asks for login and places the order', async () => {
  server.onGet('/products/1').reply(200, { ...mug, stock: 2 })
  server.onGet('/products/2').reply(200, editor)
  server.onGet('/orders').reply(200, [order])
  server.onPost('/orders').reply(() => new Promise((resolve) => setTimeout(() => resolve([201, order]), 100)))
  const store = renderApp('/products/1', { cart: cartWith({ product: editor, quantity: 1 }) })

  const add = await screen.findByRole('button', { name: 'Add to cart' })
  await userEvent.dblClick(add)
  expect(add).toBeDisabled()

  await userEvent.click(screen.getByRole('link', { name: 'Cart (3)' }))
  expect(screen.getByText('Total: $1,068.80')).toBeInTheDocument()

  await userEvent.click(screen.getByRole('link', { name: 'Log in to place the order' }))
  act(() => {
    store.dispatch(sessionStarted(sessionOf('Ana')))
  })
  await userEvent.dblClick(await screen.findByRole('button', { name: 'Place order' }))

  expect(await screen.findByRole('alert')).toHaveTextContent('Order #7 placed. Total: $1,069.80')
  expect(server.history.post.map(({ data }) => JSON.parse(data))).toEqual([
    { items: [{ productId: 2, quantity: 1 }, { productId: 1, quantity: 2 }] },
  ])
  expect(screen.getByRole('link', { name: 'Cart' })).toBeInTheDocument()
})

test('a rejected order keeps the cart and marks what cannot be bought', async () => {
  server.onGet('/products/1').replyOnce(200, twoMugs.product).onGet('/products/1').reply(200, { ...mug, stock: 1 })
  server.onPost('/orders').reply(409, { detail: 'Not enough stock' })
  renderApp('/cart', { auth: { session: sessionOf('Ana'), expired: false }, cart: cartWith(twoMugs, { product: editor, quantity: 1 }) })

  await userEvent.click(screen.getByRole('button', { name: 'Place order' }))

  expect(await screen.findByRole('alert')).toHaveTextContent('Not enough stock')
  expect(await screen.findByText('Only 1 available')).toBeInTheDocument()
  expect(screen.getByText('No longer available')).toBeInTheDocument()

  await userEvent.type(screen.getByLabelText('Quantity of Ceramic Mug'), '1')
  expect(screen.getByLabelText('Quantity of Ceramic Mug')).toHaveValue(1)
  expect(screen.queryByRole('alert')).not.toBeInTheDocument()
})

test('explains once a purchase that failed while another page was open', async () => {
  configure({ reactStrictMode: true })
  server.onPost('/orders').reply(() => new Promise((resolve) => setTimeout(() => resolve([500, {}]), 100)))
  const store = renderApp('/cart', { auth: { session: sessionOf('Ana'), expired: false }, cart: cartWith(twoMugs) })

  await userEvent.click(screen.getByRole('button', { name: 'Place order' }))
  await userEvent.click(screen.getByRole('link', { name: 'Products' }))
  await waitFor(() => expect(store.getState().cart.status).toBe('failed'))

  await userEvent.click(screen.getByRole('link', { name: 'Cart (2)' }))
  await act(() => new Promise((resolve) => setTimeout(resolve, 20)))
  expect(screen.getByRole('alert')).toBeInTheDocument()

  await userEvent.click(screen.getByRole('link', { name: 'Products' }))
  await waitFor(() => expect(store.getState().cart.error).toBeNull())
})

test('an order needs every quantity, and old prices show a warning', async () => {
  server.onGet('/products/1').reply(200, twoMugs.product)
  renderApp('/cart', { auth: { session: sessionOf('Ana'), expired: false }, cart: cartWith(twoMugs) })
  const quantity = screen.getByLabelText('Quantity of Ceramic Mug')

  await userEvent.clear(quantity)
  await userEvent.type(quantity, '0')
  expect(screen.getByText('Enter a quantity')).toBeInTheDocument()
  expect(screen.getByRole('button', { name: 'Place order' })).toBeDisabled()

  await userEvent.type(quantity, '5')
  expect(quantity).toHaveValue(2)
  expect(screen.getByRole('button', { name: 'Place order' })).toBeEnabled()

  server.onGet('/products/1').networkError()
  await userEvent.click(screen.getByRole('link', { name: 'Products' }))
  await userEvent.click(screen.getByRole('link', { name: 'Cart (2)' }))
  expect(await screen.findByText('Prices and stock could not be updated.')).toBeInTheDocument()

  await userEvent.click(screen.getByRole('button', { name: 'Remove Ceramic Mug' }))
  expect(screen.getByText('Your cart is empty.')).toBeInTheDocument()
})
