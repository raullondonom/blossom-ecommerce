import { screen, within } from '@testing-library/react'
import MockAdapter from 'axios-mock-adapter'
import { api } from '../api/client'
import { order } from '../test/orders'
import { renderApp, sessionOf } from '../test/renderApp'

const server = new MockAdapter(api)
afterEach(() => server.reset())

const auth = { session: sessionOf('Ana'), expired: false }

test('shows each order with its prices and the download of digital products', async () => {
  server.onGet('/orders').reply(200, [order, { ...order, id: 3 }])
  renderApp('/orders', { auth })

  const newest = within((await screen.findAllByRole('article'))[0])
  expect(newest.getByRole('heading', { name: 'Order #7' })).toBeInTheDocument()
  expect(newest.getByText('2 × $10.40')).toBeInTheDocument()
  expect(newest.getByText('Total: $1,069.80')).toBeInTheDocument()
  expect(newest.getByRole('link', { name: 'Download Photo Editor' })).toHaveAttribute('href', order.items[1].downloadUrl)
  expect(newest.getAllByText('Download')).toHaveLength(1)
})

test('explains an empty history and a failed one', async () => {
  server.onGet('/orders').replyOnce(200, []).onGet('/orders').reply(500)
  renderApp('/orders', { auth })
  expect(await screen.findByText('You have no orders yet.')).toBeInTheDocument()

  renderApp('/orders', { auth })
  expect(await screen.findByRole('alert')).toHaveTextContent('Something went wrong')
})
