import { type CartItem, type CartState, emptyCart } from './cartSlice'
import type { AppStore } from './index'
import { persist, readSaved } from './storage'

const KEY = 'blossom.cart'

function isItem(value: Partial<CartItem> | null): value is CartItem {
  const { product, quantity } = value ?? {}
  return (
    Number.isInteger(product?.id) &&
    typeof product?.name === 'string' &&
    typeof product.price === 'number' &&
    Number.isInteger(quantity) &&
    Number(quantity) > 0
  )
}

/** Restores the cart without the items that are damaged. */
export function loadCart(): CartState {
  const saved = readSaved(KEY)
  return { ...emptyCart, items: Array.isArray(saved) ? saved.filter(isItem) : [] }
}

export function persistCart(store: AppStore) {
  return persist(store, KEY, (state) => state.cart.items)
}
