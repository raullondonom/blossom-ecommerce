import type { Order } from '../types/api'
import { api } from './client'

export interface OrderLine {
  productId: number
  quantity: number
}

export async function createOrder(items: OrderLine[], signal: AbortSignal) {
  return (await api.post<Order>('/orders', { items }, { signal })).data
}

export async function getOrders(signal: AbortSignal) {
  return (await api.get<Order[]>('/orders', { signal })).data
}
