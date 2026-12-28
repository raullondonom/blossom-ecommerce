import { mug } from '../test/products'
import { itemAdded } from './cartSlice'
import { loadCart, persistCart } from './cartStorage'
import { makeStore } from './index'

afterEach(() => localStorage.clear())

test('the cart survives a reload, without the damaged items', () => {
  const store = makeStore()
  persistCart(store)
  store.dispatch(itemAdded({ ...mug, stock: 3 }))
  const { items } = loadCart()
  expect(items).toMatchObject([{ product: { name: 'Ceramic Mug' }, quantity: 1 }])

  localStorage.setItem('blossom.cart', JSON.stringify([null, { product: { id: 7 }, quantity: 1 }, ...items]))
  expect(loadCart().items).toEqual(items)
})
