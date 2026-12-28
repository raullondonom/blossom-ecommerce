import type { Page, Product } from '../types/api'
import { api } from './client'

export interface ProductSearch {
  page: number
  name?: string
  category?: string
  minPrice?: string
  maxPrice?: string
  sort?: string
}

export async function searchProducts(params: ProductSearch, signal: AbortSignal) {
  return (await api.get<Page<Product>>('/products', { params, signal })).data
}

export async function getProduct(id: string, signal: AbortSignal) {
  return (await api.get<Product>(`/products/${id}`, { signal })).data
}
