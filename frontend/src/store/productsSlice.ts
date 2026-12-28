import { createSlice } from '@reduxjs/toolkit'
import type { ApiError } from '../api/errors'
import { getProduct, searchProducts } from '../api/products'
import type { Page, Product } from '../types/api'
import { createApiThunk, type RequestStatus } from './createApiThunk'

interface ProductsState {
  results: Page<Product> | null
  status: RequestStatus
  error: ApiError | null
  /** The id is the one of the last request, to know which product the data belongs to. */
  detail: { id: string; product: Product | null; error: ApiError | null }
}

const initialState: ProductsState = {
  results: null,
  status: 'idle',
  error: null,
  detail: { id: '', product: null, error: null },
}

export const fetchProducts = createApiThunk('products/search', searchProducts)
export const fetchProduct = createApiThunk('products/detail', getProduct)

const productsSlice = createSlice({
  name: 'products',
  initialState,
  reducers: {},
  extraReducers: (builder) => {
    builder
      .addCase(fetchProducts.pending, (state) => {
        state.status = 'loading'
      })
      .addCase(fetchProducts.fulfilled, (state, { payload }) => {
        state.status = 'succeeded'
        state.results = payload
        state.error = null
      })
      .addCase(fetchProducts.rejected, (state, { payload, meta }) => {
        // A cancelled search was replaced by a newer one, which now owns the status.
        if (meta.aborted) return
        state.status = 'failed'
        state.error = payload ?? null
      })
      .addCase(fetchProduct.pending, (state, { meta }) => {
        // Opening the same product again keeps it on screen while it is updated.
        if (state.detail.id !== meta.arg) state.detail = { id: meta.arg, product: null, error: null }
      })
      .addCase(fetchProduct.fulfilled, (state, { payload, meta }) => {
        state.detail = { id: meta.arg, product: payload, error: null }
      })
      .addCase(fetchProduct.rejected, (state, { payload, meta }) => {
        if (!meta.aborted) state.detail = { id: meta.arg, product: null, error: payload ?? null }
      })
  },
})

export default productsSlice.reducer
