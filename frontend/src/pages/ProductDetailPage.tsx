import Alert from '@mui/material/Alert'
import Button from '@mui/material/Button'
import Paper from '@mui/material/Paper'
import Stack from '@mui/material/Stack'
import Typography from '@mui/material/Typography'
import { useEffect } from 'react'
import { Link, useLocation, useParams } from 'react-router-dom'
import { AddToCart } from '../components/AddToCart'
import { Availability } from '../components/Availability'
import { useAppDispatch, useAppSelector } from '../store'
import { fetchProduct } from '../store/productsSlice'
import { CATEGORY_LABELS, formatPrice } from '../utils/format'

const PRODUCT_ID = /^\d{1,18}$/

function ProductDetail({ id }: { id: string }) {
  const detail = useAppSelector((state) => state.products.detail)
  const dispatch = useAppDispatch()

  useEffect(() => {
    const request = dispatch(fetchProduct(id))
    return () => request.abort()
  }, [dispatch, id])

  // Until the request starts, the store still has the previous product.
  if (detail.id !== id) return null
  const { product, error } = detail
  if (error) return <Alert severity="error">{error.message}</Alert>
  if (!product) return null

  return (
    <Paper sx={{ p: 3 }}>
      <Stack spacing={2} sx={{ alignItems: 'flex-start', overflowWrap: 'anywhere' }}>
        <Typography variant="overline" color="text.secondary">
          {CATEGORY_LABELS[product.category]}
        </Typography>
        <Typography variant="h4" component="h1">
          {product.name}
        </Typography>
        <Typography variant="h5" component="p" color="primary">
          {formatPrice(product.price)}
        </Typography>
        <Availability product={product} />
        {product.description && <Typography sx={{ whiteSpace: 'pre-line' }}>{product.description}</Typography>}
        {product.type === 'PHYSICAL' && <Typography color="text.secondary">Weight: {product.weightKg} kg</Typography>}
        <AddToCart product={product} />
      </Stack>
    </Paper>
  )
}

export function ProductDetailPage() {
  const { id = '' } = useParams()
  // The product card sends the search of the catalog, so the way back keeps the filters.
  const catalog = (useLocation().state as { catalog?: string } | null)?.catalog ?? ''

  return (
    <>
      <Button component={Link} to={`/${catalog}`} sx={{ mb: 2 }}>
        Back to products
      </Button>
      {PRODUCT_ID.test(id) ? <ProductDetail id={id} /> : <Alert severity="error">Product not found</Alert>}
    </>
  )
}
