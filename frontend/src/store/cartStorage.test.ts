import { mug } from '../test/products'
import { itemAdded } from './cartSlice'
import { loadCart, persistCart } from './cartStorage'
import { makeStore } from './index'

afterEach(() => {
  vi.restoreAllMocks()
  localStorage.clear()
})

test('the cart survives a reload, without the damaged items', () => {
  const store = makeStore()
  persistCart(store)
  store.dispatch(itemAdded({ ...mug, stock: 3 }))
  const { items } = loadCart()
  expect(items).toMatchObject([{ product: { name: 'Ceramic Mug' }, quantity: 1 }])

  localStorage.setItem('blossom.cart', JSON.stringify([null, { product: { id: 7 }, quantity: 1 }, ...items]))
  expect(loadCart().items).toEqual(items)
})

test('the cart works when the browser blocks the storage', () => {
  const blocked = () => {
    throw new DOMException('Blocked', 'SecurityError')
  }
  vi.spyOn(Storage.prototype, 'getItem').mockImplementation(blocked)
  vi.spyOn(Storage.prototype, 'setItem').mockImplementation(blocked)

  const store = makeStore({ cart: loadCart() })
  persistCart(store)
  store.dispatch(itemAdded({ ...mug, stock: 3 }))
  expect(store.getState().cart.items).toHaveLength(1)
})
