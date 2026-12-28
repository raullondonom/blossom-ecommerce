import Alert from '@mui/material/Alert'
import Box from '@mui/material/Box'
import Button from '@mui/material/Button'
import Divider from '@mui/material/Divider'
import Paper from '@mui/material/Paper'
import Typography from '@mui/material/Typography'
import { useCallback, useEffect, useRef } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { CartRow } from '../components/CartRow'
import { PageHeading } from '../components/PageHeading'
import { EmptyState, LoadError } from '../components/PageStates'
import { useAppDispatch, useAppSelector } from '../store'
import { cartClosed, checkout, refreshCart, selectTotal } from '../store/cartSlice'
import { formatPrice } from '../utils/format'
import { useRequest } from '../utils/useRequest'

export function CartPage() {
  const { items, status, error, refreshError } = useAppSelector((state) => state.cart)
  const total = useAppSelector(selectTotal)
  const session = useAppSelector((state) => state.auth.session)
  const dispatch = useAppDispatch()
  const navigate = useNavigate()
  const sending = status === 'loading'
  const incomplete = items.some(({ quantity }) => quantity === 0)
  const closing = useRef<number>(undefined)

  const load = useCallback(() => dispatch(refreshCart()), [dispatch])
  const retry = useRequest(load)

  useEffect(() => {
    // StrictMode closes and reopens the page at once, and that must not count as leaving the cart.
    window.clearTimeout(closing.current)
    return () => {
      closing.current = window.setTimeout(() => dispatch(cartClosed()))
    }
  }, [dispatch])

  async function placeOrder() {
    const lines = items.map(({ product, quantity }) => ({ productId: product.id, quantity }))
    const result = await dispatch(checkout(lines))
    if (checkout.fulfilled.match(result)) {
      void navigate('/orders', { state: { placedId: result.payload.id } })
      return
    }
    // Marks the products that made the order fail.
    void dispatch(refreshCart())
  }

  return (
    <>
      <PageHeading title="Shopping cart" />
      {items.length > 0 && refreshError && !error && (
        <LoadError
          error={refreshError}
          message="Prices and stock could not be updated."
          onRetry={retry}
        />
      )}
      {items.length === 0 ? (
        <EmptyState message="Your cart is empty." />
      ) : (
        <Paper sx={{ px: { xs: 2, sm: 3 }, py: 1 }}>
          <Box component="ul" sx={{ listStyle: 'none', m: 0, p: 0 }}>
            {items.map((item) => (
              <CartRow key={item.product.id} item={item} disabled={sending} />
            ))}
          </Box>
          <Divider />
          <Box sx={{ display: 'flex', flexDirection: 'column', alignItems: 'flex-end', gap: 1, py: 2 }}>
            <Typography variant="h6" component="p">
              Total: {formatPrice(total)}
            </Typography>
            <Typography variant="body2" color="textSecondary" sx={{ textAlign: 'right' }}>
              Prices and stock are confirmed when you place the order.
            </Typography>
            {error && (
              <Alert severity="error">
                {session ? (error.fields.items ?? error.message) : 'Your session ended. Log in to place the order.'}
              </Alert>
            )}
            {session ? (
              <Button variant="contained" size="large" loading={sending} disabled={incomplete} onClick={placeOrder}>
                Place order
              </Button>
            ) : (
              <Button component={Link} to="/login" state={{ from: '/cart' }} variant="contained" size="large">
                Log in to place the order
              </Button>
            )}
          </Box>
        </Paper>
      )}
    </>
  )
}
