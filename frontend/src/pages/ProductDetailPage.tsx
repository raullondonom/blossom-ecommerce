import Button from '@mui/material/Button'
import Paper from '@mui/material/Paper'
import Stack from '@mui/material/Stack'
import Typography from '@mui/material/Typography'
import { useCallback } from 'react'
import { Link, useLocation, useParams } from 'react-router-dom'
import { AddToCart } from '../components/AddToCart'
import { Availability } from '../components/Availability'
import { PageHeading } from '../components/PageHeading'
import { LoadError } from '../components/PageStates'
import { ProductDetailSkeleton } from '../components/Skeletons'
import { useAppDispatch, useAppSelector } from '../store'
import { fetchProduct } from '../store/productsSlice'
import { CATEGORY_LABELS, formatPrice } from '../utils/format'
import { usePageTitle } from '../utils/usePageTitle'
import { useRequest } from '../utils/useRequest'

const PRODUCT_ID = /^\d{1,18}$/

function ProductDetail({ id }: { id: string }) {
  const detail = useAppSelector((state) => state.products.detail)
  const dispatch = useAppDispatch()

  const load = useCallback(() => dispatch(fetchProduct(id)), [dispatch, id])
  const retry = useRequest(load)

  // Until the request starts, the store still has the previous product.
  const { product, error } = detail.id === id ? detail : { product: null, error: null }
  usePageTitle(product?.name ?? 'Product')
  if (error) return <LoadError error={error} onRetry={retry} />
  if (!product) return <ProductDetailSkeleton />

  return (
    <Paper sx={{ p: { xs: 2, sm: 3 } }}>
      <Stack spacing={2} sx={{ alignItems: 'flex-start', overflowWrap: 'anywhere' }}>
        <Typography variant="overline" color="textSecondary">
          {CATEGORY_LABELS[product.category]}
        </Typography>
        <PageHeading title={product.name} />
        <Typography variant="h5" component="p" color="primary">
          {formatPrice(product.price)}
        </Typography>
        <Availability product={product} />
        {product.description && <Typography sx={{ whiteSpace: 'pre-line' }}>{product.description}</Typography>}
        {product.type === 'PHYSICAL' && <Typography color="textSecondary">Weight: {product.weightKg} kg</Typography>}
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
      {PRODUCT_ID.test(id) ? <ProductDetail id={id} /> : <PageHeading title="Product not found" />}
    </>
  )
}
