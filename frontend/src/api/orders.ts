import { api } from './client'

export interface OrderLine {
  productId: number
  quantity: number
}

export async function createOrder(items: OrderLine[], signal: AbortSignal) {
  await api.post('/orders', { items }, { signal })
}
