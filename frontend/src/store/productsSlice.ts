import { createSlice } from '@reduxjs/toolkit'
import type { ApiError } from '../api/errors'
import { searchProducts } from '../api/products'
import type { Page, Product } from '../types/api'
import { createApiThunk, type RequestStatus } from './createApiThunk'

interface ProductsState {
  results: Page<Product> | null
  status: RequestStatus
  error: ApiError | null
}

const initialState: ProductsState = { results: null, status: 'idle', error: null }

export const fetchProducts = createApiThunk('products/search', searchProducts)

const productsSlice = createSlice({
  name: 'products',
  initialState,
  reducers: {},
  extraReducers: (builder) => {
    builder
      .addCase(fetchProducts.pending, (state) => {
        state.status = 'loading'
        state.error = null
      })
      .addCase(fetchProducts.fulfilled, (state, { payload }) => {
        state.status = 'succeeded'
        state.results = payload
      })
      .addCase(fetchProducts.rejected, (state, { payload, meta }) => {
        // A cancelled search was replaced by a newer one, which now owns the status.
        if (meta.aborted) return
        state.status = 'failed'
        state.error = payload ?? null
      })
  },
})

export default productsSlice.reducer
