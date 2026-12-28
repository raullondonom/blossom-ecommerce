import type { Page, Product } from '../types/api'
import { api } from './client'

export interface ProductSearch {
  page: number
}

export async function searchProducts(params: ProductSearch, signal: AbortSignal) {
  return (await api.get<Page<Product>>('/products', { params, signal })).data
}
