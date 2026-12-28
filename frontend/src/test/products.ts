import type { Product } from '../types/api'

export const mug = {
  id: 1, type: 'PHYSICAL', name: 'Ceramic Mug', description: null, price: 9.9, category: 'HOME', weightKg: 0.38, stock: 0,
} satisfies Product

export const editor = {
  id: 2, type: 'DIGITAL', name: 'Photo Editor', description: 'Edit photos', price: 1049, category: 'SOFTWARE', weightKg: null, stock: null,
} satisfies Product
