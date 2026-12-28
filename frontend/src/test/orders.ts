import type { Order } from '../types/api'

export const order: Order = {
  id: 7,
  createdAt: '2026-12-27T18:05:00Z',
  total: 1069.8,
  items: [
    { productId: 1, productName: 'Ceramic Mug', quantity: 2, unitPrice: 10.4, subtotal: 20.8, downloadUrl: null },
    { productId: 2, productName: 'Photo Editor', quantity: 1, unitPrice: 1049, subtotal: 1049, downloadUrl: 'https://example.com/editor.zip' },
  ],
}
