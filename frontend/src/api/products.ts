import { isAxiosError } from 'axios'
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

/** Like getProduct, but a product that no longer exists is null instead of an error. */
export async function findProduct(id: string, signal: AbortSignal) {
  try {
    return await getProduct(id, signal)
  } catch (error) {
    if (isAxiosError(error) && error.response?.status === 404) return null
    throw error
  }
}
