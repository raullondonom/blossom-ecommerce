export interface User {
  id: number
  name: string
  email: string
  role: 'CUSTOMER' | 'ADMIN'
}

/** Response of login and registration. The application keeps it as the current session. */
export interface Session {
  token: string
  expiresAt: string
  user: User
}

export type Category = 'ELECTRONICS' | 'CLOTHING' | 'HOME' | 'BOOKS' | 'SOFTWARE'

interface ProductData {
  id: number
  name: string
  description: string | null
  price: number
  category: Category
}

/** Only physical products have weight and stock. */
export type Product =
  | (ProductData & { type: 'PHYSICAL'; weightKg: number; stock: number })
  | (ProductData & { type: 'DIGITAL'; weightKg: null; stock: null })

/** One page of results. The page number starts at 0. */
export interface Page<T> {
  content: T[]
  page: { size: number; number: number; totalElements: number; totalPages: number }
}

/** Name and price are the ones of the purchase. Only digital products have a download link. */
export interface OrderItem {
  productId: number
  productName: string
  quantity: number
  unitPrice: number
  subtotal: number
  downloadUrl: string | null
}

export interface Order {
  id: number
  createdAt: string
  total: number
  items: OrderItem[]
}
