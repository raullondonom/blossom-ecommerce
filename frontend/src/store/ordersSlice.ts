import { createSlice, isAnyOf } from '@reduxjs/toolkit'
import type { ApiError } from '../api/errors'
import { getOrders } from '../api/orders'
import type { Order } from '../types/api'
import { logout, sessionExpired, sessionStarted } from './authSlice'
import { checkout } from './cartSlice'
import { createApiThunk, type RequestStatus } from './createApiThunk'

interface OrdersState {
  /** Newest first, as the API returns them. Null until the first answer. */
  list: Order[] | null
  status: RequestStatus
  error: ApiError | null
}

const initialState: OrdersState = { list: null, status: 'idle', error: null }

export const fetchOrders = createApiThunk('orders/history', (_: void, signal) => getOrders(signal))

const ordersSlice = createSlice({
  name: 'orders',
  initialState,
  reducers: {},
  extraReducers: (builder) => {
    builder
      .addCase(fetchOrders.pending, (state) => {
        state.status = 'loading'
        state.error = null
      })
      .addCase(fetchOrders.fulfilled, (state, { payload }) => {
        state.status = 'succeeded'
        state.list = payload
      })
      .addCase(fetchOrders.rejected, (state, { payload, meta }) => {
        if (meta.aborted) return
        state.status = 'failed'
        state.error = payload ?? null
      })
      // The new order can be shown even if the history fails to load.
      .addCase(checkout.fulfilled, (state, { payload }) => {
        const others = state.list?.filter(({ id }) => id !== payload.id) ?? []
        state.list = [payload, ...others]
      })
      // The orders of one account are never shown to the next one.
      .addMatcher(isAnyOf(logout, sessionExpired, sessionStarted), () => initialState)
  },
})

export default ordersSlice.reducer
