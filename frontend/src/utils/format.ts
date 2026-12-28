import type { Category } from '../types/api'

export const CATEGORY_LABELS: Record<Category, string> = {
  ELECTRONICS: 'Electronics',
  CLOTHING: 'Clothing',
  HOME: 'Home',
  BOOKS: 'Books',
  SOFTWARE: 'Software',
}

const price = new Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD' })

export function formatPrice(amount: number) {
  return price.format(amount)
}
