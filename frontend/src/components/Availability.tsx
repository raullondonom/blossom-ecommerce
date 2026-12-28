import Chip from '@mui/material/Chip'
import type { Product } from '../types/api'

const FEW_UNITS = 5

/** Tells whether the product can be bought. Digital products have no stock limit. */
export function Availability({ product }: { product: Product }) {
  if (product.type === 'DIGITAL') return <Chip size="small" color="info" variant="outlined" label="Digital download" />
  if (product.stock === 0) return <Chip size="small" label="Sold out" />
  if (product.stock <= FEW_UNITS) return <Chip size="small" color="warning" label={`Only ${product.stock} left`} />
  return <Chip size="small" color="success" variant="outlined" label="In stock" />
}
