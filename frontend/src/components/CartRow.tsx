import Box from '@mui/material/Box'
import Button from '@mui/material/Button'
import Link from '@mui/material/Link'
import TextField from '@mui/material/TextField'
import Typography from '@mui/material/Typography'
import { type ChangeEvent, useState } from 'react'
import { Link as RouterLink } from 'react-router-dom'
import { useAppDispatch } from '../store'
import { type CartItem, itemRemoved, maxQuantity, quantityChanged } from '../store/cartSlice'
import { formatPrice } from '../utils/format'

/** Explains why the item cannot be bought as it is. */
function problemOf({ product, quantity, missing }: CartItem) {
  const max = maxQuantity(product)
  if (missing) return 'No longer available'
  if (max === 0) return 'Sold out'
  return quantity > max ? `Only ${max} available` : null
}

export function CartRow({ item, disabled }: { item: CartItem; disabled: boolean }) {
  const { product, quantity } = item
  const dispatch = useAppDispatch()
  const max = maxQuantity(product)
  const problem = problemOf(item)
  // Keeps what is being typed, like an empty field, until it is a valid quantity or the field loses the focus.
  const [draft, setDraft] = useState<string | null>(null)

  function handleChange({ target }: ChangeEvent<HTMLInputElement>) {
    const typed = Number(target.value)
    if (!Number.isInteger(typed) || typed < 1) {
      setDraft(target.value)
      return
    }
    setDraft(null)
    dispatch(quantityChanged({ id: product.id, quantity: Math.min(typed, max) }))
  }

  return (
    <Box component="li" sx={{ display: 'flex', flexWrap: 'wrap', alignItems: 'center', gap: 2, py: 2 }}>
      <Box sx={{ flex: '1 1 200px', overflowWrap: 'anywhere' }}>
        <Link component={RouterLink} to={`/products/${product.id}`}>
          {product.name}
        </Link>
        <Typography color="text.secondary">{formatPrice(product.price)}</Typography>
      </Box>
      <TextField
        type="number"
        size="small"
        label="Quantity"
        value={draft ?? quantity}
        onChange={handleChange}
        onBlur={() => setDraft(null)}
        disabled={disabled || item.missing || max === 0}
        error={problem !== null}
        helperText={problem ?? (quantity === max && `Maximum ${max}`)}
        slotProps={{ htmlInput: { min: 1, max, 'aria-label': `Quantity of ${product.name}` } }}
        sx={{ width: 150 }}
      />
      <Typography sx={{ minWidth: 90, textAlign: 'right' }}>{formatPrice(product.price * quantity)}</Typography>
      <Button
        disabled={disabled}
        aria-label={`Remove ${product.name}`}
        onClick={() => dispatch(itemRemoved(product.id))}
      >
        Remove
      </Button>
    </Box>
  )
}
