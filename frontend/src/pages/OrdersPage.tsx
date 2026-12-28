import Alert from '@mui/material/Alert'
import Button from '@mui/material/Button'
import Typography from '@mui/material/Typography'
import { useEffect } from 'react'
import { Link, useLocation } from 'react-router-dom'
import { OrderCard } from '../components/OrderCard'
import { useAppDispatch, useAppSelector } from '../store'
import { fetchOrders } from '../store/ordersSlice'
import { formatPrice } from '../utils/format'

export function OrdersPage() {
  const { list, error } = useAppSelector((state) => state.orders)
  const dispatch = useAppDispatch()
  // The cart sends the id of the order that was just placed.
  const placedId = (useLocation().state as { placedId?: number } | null)?.placedId
  const placed = list?.find(({ id }) => id === placedId)

  // A purchase can finish with this page already open, so it also loads the orders again.
  useEffect(() => {
    const request = dispatch(fetchOrders())
    return () => request.abort()
  }, [dispatch, placedId])

  return (
    <>
      <Typography variant="h4" component="h1" gutterBottom>
        Order history
      </Typography>
      {placed && (
        <Alert sx={{ mb: 2 }}>
          Order #{placed.id} placed. Total: {formatPrice(placed.total)}
        </Alert>
      )}
      {error && (
        <Alert severity="error" sx={{ mb: 2 }}>
          {error.message}
        </Alert>
      )}
      {list?.length === 0 && (
        <>
          <Typography gutterBottom>You have no orders yet.</Typography>
          <Button component={Link} to="/" variant="contained">
            See products
          </Button>
        </>
      )}
      {list?.map((order) => <OrderCard key={order.id} order={order} />)}
    </>
  )
}
