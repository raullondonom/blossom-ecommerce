import Alert from '@mui/material/Alert'
import { useCallback } from 'react'
import { useLocation } from 'react-router-dom'
import { OrderCard } from '../components/OrderCard'
import { PageHeading } from '../components/PageHeading'
import { EmptyState, LoadError } from '../components/PageStates'
import { OrdersSkeleton } from '../components/Skeletons'
import { useAppDispatch, useAppSelector } from '../store'
import { fetchOrders } from '../store/ordersSlice'
import { formatPrice } from '../utils/format'
import { useRequest } from '../utils/useRequest'

export function OrdersPage() {
  const { list, complete, status, error } = useAppSelector((state) => state.orders)
  const dispatch = useAppDispatch()
  // The cart sends the id of the order that was just placed.
  const placedId = (useLocation().state as { placedId?: number } | null)?.placedId
  const placed = list?.find(({ id }) => id === placedId)

  const load = useCallback(() => dispatch(fetchOrders()), [dispatch])
  // A purchase can finish with this page already open, so it loads the orders again.
  const retry = useRequest(load, placedId)

  return (
    <>
      <PageHeading title="Order history" />
      {placed && (
        <Alert sx={{ mb: 2 }}>
          Order #{placed.id} placed. Total: {formatPrice(placed.total)}
        </Alert>
      )}
      {error && <LoadError error={error} onRetry={retry} />}
      {list?.length === 0 && !error && <EmptyState message="You have no orders yet." />}
      {list?.map((order) => <OrderCard key={order.id} order={order} />)}
      {/* After a purchase the new order is already here, while the others are still on their way. */}
      {status === 'loading' && !complete && !error && <OrdersSkeleton orders={list ? 1 : 3} />}
    </>
  )
}
