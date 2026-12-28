import Button from '@mui/material/Button'
import Stack from '@mui/material/Stack'
import Typography from '@mui/material/Typography'
import { useAppDispatch, useAppSelector } from '../store'
import { itemAdded, maxQuantity } from '../store/cartSlice'
import type { Product } from '../types/api'

/** Adds units until the cart has all the available ones. Sold out products have no button. */
export function AddToCart({ product }: { product: Product }) {
  const inCart = useAppSelector(({ cart }) => cart.items.find((item) => item.product.id === product.id)?.quantity ?? 0)
  const dispatch = useAppDispatch()
  const max = maxQuantity(product)

  return (
    <Stack direction="row" useFlexGap spacing={2} sx={{ alignItems: 'center', flexWrap: 'wrap' }}>
      {max > 0 && (
        <Button variant="contained" disabled={inCart >= max} onClick={() => dispatch(itemAdded(product))}>
          Add to cart
        </Button>
      )}
      <Typography role="status">
        {inCart > 0 && `${inCart} in your cart${inCart >= max ? ', no more available' : ''}`}
      </Typography>
    </Stack>
  )
}
