import { mug } from '../test/products'
import { cartReplaced, checkout, emptyCart } from './cartSlice'
import { makeStore } from './index'
import { followOtherTabs } from './otherTabs'

afterEach(() => localStorage.clear())

test('follows the cart of another tab and restarts when its session changes', () => {
  const restart = vi.fn()
  const store = makeStore()
  const stop = followOtherTabs(store, restart)
  const changed = (key: string) => window.dispatchEvent(new StorageEvent('storage', { key }))

  localStorage.setItem('blossom.cart', JSON.stringify([{ product: mug, quantity: 2 }]))
  changed('blossom.cart')
  expect(store.getState().cart.items).toEqual([{ product: mug, quantity: 2 }])
  expect(restart).not.toHaveBeenCalled()

  changed('blossom.session')
  expect(restart).toHaveBeenCalledOnce()
  stop()
})

test('waits for the answer to a purchase before restarting', () => {
  const restart = vi.fn()
  const store = makeStore({ cart: { ...emptyCart, status: 'loading' } })
  const stop = followOtherTabs(store, restart)

  window.dispatchEvent(new StorageEvent('storage', { key: 'blossom.session' }))
  store.dispatch(cartReplaced([]))
  expect(restart).not.toHaveBeenCalled()

  store.dispatch({ type: checkout.rejected.type })
  expect(restart).toHaveBeenCalledOnce()
  stop()
})
