import Alert from '@mui/material/Alert'
import Box from '@mui/material/Box'
import Button from '@mui/material/Button'
import Divider from '@mui/material/Divider'
import Paper from '@mui/material/Paper'
import Typography from '@mui/material/Typography'
import { useEffect } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { CartRow } from '../components/CartRow'
import { useAppDispatch, useAppSelector } from '../store'
import { cartOpened, checkout, refreshCart, selectTotal } from '../store/cartSlice'
import { formatPrice } from '../utils/format'

export function CartPage() {
  const { items, status, error } = useAppSelector((state) => state.cart)
  const total = useAppSelector(selectTotal)
  const session = useAppSelector((state) => state.auth.session)
  const dispatch = useAppDispatch()
  const navigate = useNavigate()
  const sending = status === 'loading'

  useEffect(() => {
    dispatch(cartOpened())
    const request = dispatch(refreshCart())
    return () => request.abort()
  }, [dispatch])

  async function placeOrder() {
    const lines = items.map(({ product, quantity }) => ({ productId: product.id, quantity }))
    const result = await dispatch(checkout(lines))
    if (checkout.fulfilled.match(result)) {
      navigate('/orders', { state: { placedId: result.payload.id } })
      return
    }
    // Marks the products that made the order fail.
    dispatch(refreshCart())
  }

  return (
    <>
      <Typography variant="h4" component="h1" gutterBottom>
        Shopping cart
      </Typography>
      {items.length === 0 ? (
        <>
          <Typography gutterBottom>Your cart is empty.</Typography>
          <Button component={Link} to="/" variant="contained">
            See products
          </Button>
        </>
      ) : (
        <Paper sx={{ px: 3, py: 1 }}>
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
            <Typography variant="body2" color="text.secondary">
              Prices and stock are confirmed when you place the order.
            </Typography>
            {error && (
              <Alert severity="error">
                {session ? (error.fields.items ?? error.message) : 'Your session ended. Log in to place the order.'}
              </Alert>
            )}
            {session ? (
              <Button variant="contained" size="large" loading={sending} onClick={placeOrder}>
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
