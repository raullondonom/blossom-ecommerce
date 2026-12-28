import { createSlice, isAnyOf, type PayloadAction } from '@reduxjs/toolkit'
import type { ApiError } from '../api/errors'
import { createOrder } from '../api/orders'
import { findProduct } from '../api/products'
import type { Product } from '../types/api'
import { logout } from './authSlice'
import { createApiThunk, type RequestStatus } from './createApiThunk'

/** The product is a copy, updated each time the cart opens. The API confirms price and stock when buying. */
export interface CartItem {
  product: Product
  /** Zero while the field is empty. The order cannot be placed until it has a value. */
  quantity: number
  /** True when the product no longer exists. */
  missing?: boolean
}

export interface CartState {
  items: CartItem[]
  /** Status and error of the purchase. */
  status: RequestStatus
  error: ApiError | null
  /** Why the products could not be read again, so their prices may be old. */
  refreshError: ApiError | null
}

export const emptyCart: CartState = { items: [], status: 'idle', error: null, refreshError: null }

/** The API accepts this many units of a product in one order. */
const MAX_UNITS = 99

export function maxQuantity({ stock }: Product) {
  return Math.min(stock ?? MAX_UNITS, MAX_UNITS)
}

export const checkout = createApiThunk('cart/checkout', createOrder)

/** Reads again every product of the cart. */
export const refreshCart = createApiThunk('cart/refresh', (_: void, signal, getState) => {
  const { items } = (getState() as { cart: CartState }).cart
  return Promise.all(
    items.map(async ({ product: { id } }) => ({ id, product: await findProduct(String(id), signal) })),
  )
})

const cartSlice = createSlice({
  name: 'cart',
  initialState: emptyCart,
  reducers: {
    /** Forgets the error once it was seen. A purchase that fails later is explained in the next visit. */
    cartClosed: (state) => {
      state.error = null
    },
    /** Takes the cart that another tab saved. */
    cartReplaced: (state, { payload }: PayloadAction<CartItem[]>) => {
      state.items = payload
    },
    /** Adds one unit, without going over the stock. */
    itemAdded: ({ items }, { payload: product }: PayloadAction<Product>) => {
      const max = maxQuantity(product)
      const item = items.find((current) => current.product.id === product.id)
      if (item) {
        item.product = product
        item.missing = false
        item.quantity = Math.min(item.quantity + 1, max)
      } else if (max > 0) {
        items.push({ product, quantity: 1 })
      }
    },
    quantityChanged: ({ items }, { payload }: PayloadAction<{ id: number; quantity: number }>) => {
      const item = items.find(({ product }) => product.id === payload.id)
      if (item) item.quantity = payload.quantity
    },
    itemRemoved: (state, { payload: id }: PayloadAction<number>) => {
      state.items = state.items.filter(({ product }) => product.id !== id)
    },
  },
  extraReducers: (builder) => {
    builder
      .addCase(checkout.pending, (state) => {
        state.status = 'loading'
        state.error = null
      })
      .addCase(checkout.rejected, (state, { payload }) => {
        state.status = 'failed'
        state.error = payload ?? null
      })
      .addCase(checkout.fulfilled, (state, { meta }) => {
        state.status = 'idle'
        // Units added while the order was being sent stay in the cart.
        for (const { productId, quantity } of meta.arg) {
          const item = state.items.find(({ product }) => product.id === productId)
          if (item) item.quantity -= quantity
        }
        state.items = state.items.filter(({ quantity }) => quantity > 0)
      })
      .addCase(refreshCart.rejected, (state, { payload, meta }) => {
        if (!meta.aborted) state.refreshError = payload ?? null
      })
      .addCase(refreshCart.fulfilled, (state, { payload }) => {
        state.refreshError = null
        for (const item of state.items) {
          const current = payload.find(({ id }) => id === item.product.id)
          if (!current) continue
          item.missing = current.product === null
          item.product = current.product ?? item.product
        }
      })
      // The cart survives an expired session, but not a logout.
      .addCase(logout, () => emptyCart)
      // The error was about the cart before the change.
      .addMatcher(isAnyOf(cartReplaced, itemAdded, quantityChanged, itemRemoved), (state) => {
        state.error = null
      })
  },
  selectors: {
    selectCount: ({ items }) => items.reduce((sum, { quantity }) => sum + quantity, 0),
    // Adds whole cents, because decimals like 0.1 + 0.2 are not exact.
    selectTotal: ({ items }) =>
      items.reduce((sum, { product, quantity }) => sum + Math.round(product.price * 100) * quantity, 0) / 100,
  },
})

export const { cartClosed, cartReplaced, itemAdded, quantityChanged, itemRemoved } = cartSlice.actions
export const { selectCount, selectTotal } = cartSlice.selectors
export default cartSlice.reducer
