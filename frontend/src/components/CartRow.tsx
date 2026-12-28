import Box from '@mui/material/Box'
import Button from '@mui/material/Button'
import Link from '@mui/material/Link'
import TextField from '@mui/material/TextField'
import Typography from '@mui/material/Typography'
import type { ChangeEvent } from 'react'
import { Link as RouterLink } from 'react-router-dom'
import { useAppDispatch } from '../store'
import { type CartItem, itemRemoved, maxQuantity, quantityChanged } from '../store/cartSlice'
import { formatPrice } from '../utils/format'

/** Explains why the item cannot be bought as it is. */
function problemOf({ product, quantity, missing }: CartItem) {
  const max = maxQuantity(product)
  if (missing) return 'No longer available'
  if (max === 0) return 'Sold out'
  if (quantity === 0) return 'Enter a quantity'
  return quantity > max ? `Only ${max} available` : null
}

export function CartRow({ item, disabled }: { item: CartItem; disabled: boolean }) {
  const { product, quantity } = item
  const dispatch = useAppDispatch()
  const max = maxQuantity(product)
  const problem = problemOf(item)

  function handleChange({ target }: ChangeEvent<HTMLInputElement>) {
    const typed = Number(target.value)
    const valid = Number.isInteger(typed) && typed > 0
    dispatch(quantityChanged({ id: product.id, quantity: valid ? Math.min(typed, max) : 0 }))
  }

  return (
    <Box component="li" sx={{ display: 'flex', flexWrap: 'wrap', alignItems: 'center', gap: { xs: 1, sm: 2 }, py: 2 }}>
      <Box sx={{ flex: { xs: '1 0 100%', sm: '1 1 120px' }, overflowWrap: 'anywhere' }}>
        <Link component={RouterLink} to={`/products/${product.id}`} sx={{ display: 'inline-block', py: 0.5 }}>
          {product.name}
        </Link>
        <Typography color="textSecondary">{formatPrice(product.price)}</Typography>
      </Box>
      <TextField
        type="number"
        size="small"
        label="Quantity"
        value={quantity || ''}
        onChange={handleChange}
        disabled={disabled || item.missing || max === 0}
        error={problem !== null}
        helperText={problem ?? (quantity === max && `Maximum ${max}`)}
        slotProps={{ htmlInput: { min: 1, max, 'aria-label': `Quantity of ${product.name}` } }}
        sx={{ width: { xs: 100, sm: 150 } }}
      />
      <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, ml: 'auto' }}>
        <Typography sx={{ minWidth: { sm: 90 }, textAlign: 'right' }}>{formatPrice(product.price * quantity)}</Typography>
        <Button
          disabled={disabled}
          aria-label={`Remove ${product.name}`}
          onClick={() => dispatch(itemRemoved(product.id))}
        >
          Remove
        </Button>
      </Box>
    </Box>
  )
}
