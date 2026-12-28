import Box from '@mui/material/Box'
import Grid from '@mui/material/Grid'
import Pagination from '@mui/material/Pagination'
import PaginationItem from '@mui/material/PaginationItem'
import Typography from '@mui/material/Typography'
import { useCallback } from 'react'
import { Link, Navigate, useSearchParams } from 'react-router-dom'
import { PageHeading } from '../components/PageHeading'
import { LoadError } from '../components/PageStates'
import { ProductCard } from '../components/ProductCard'
import { ProductFilterForm } from '../components/ProductFilterForm'
import { ProductListSkeleton } from '../components/Skeletons'
import { useAppDispatch, useAppSelector } from '../store'
import { fetchProducts } from '../store/productsSlice'
import { filtersOf, pageOf, searchOf, toQuery } from '../utils/productFilters'
import { useRequest } from '../utils/useRequest'

/** Sums up the search, for the screen and for screen readers. */
function summaryOf(total: number, filtered: boolean) {
  if (total === 0) return filtered ? 'No products match your search.' : 'There are no products yet.'
  return total === 1 ? '1 product' : `${total} products`
}

export function ProductListPage() {
  const [params] = useSearchParams()
  const page = pageOf(params)
  const filters = filtersOf(params)
  const { results, status, error } = useAppSelector((state) => state.products)
  const loading = status === 'loading'
  // An empty result says nothing about the new search.
  const waiting = !results || (loading && results.content.length === 0)
  const dispatch = useAppDispatch()

  const load = useCallback(() => dispatch(fetchProducts(searchOf(params))), [dispatch, params])
  const retry = useRequest(load)

  const { number, totalPages } = results?.page ?? { number: 0, totalPages: 0 }
  // An old link can point to a page that no longer exists.
  if (page > totalPages && totalPages > 0 && number === page - 1) {
    return <Navigate to={toQuery(filters, totalPages)} replace />
  }

  return (
    <>
      <PageHeading title="Products" />
      <ProductFilterForm />
      {error && <LoadError error={error} onRetry={retry} />}
      <Typography role="status" color="textSecondary" gutterBottom sx={{ minHeight: '1.5em' }}>
        {!waiting && !error && summaryOf(results.page.totalElements, toQuery(filters) !== '?')}
      </Typography>
      {waiting && !error && <ProductListSkeleton />}
      {!waiting && !error && (
        // While a new search loads, the previous results stay on screen, dimmed if it takes a while.
        <Box aria-busy={loading} sx={loading ? { opacity: 0.5, transition: 'opacity 150ms 300ms' } : undefined}>
          <Grid container spacing={2}>
            {results.content.map((product) => (
              <Grid key={product.id} size={{ xs: 12, sm: 6, md: 4 }}>
                <ProductCard product={product} />
              </Grid>
            ))}
          </Grid>
          {totalPages > 1 && (
            <Pagination
              sx={{ mt: 3, '& ul': { justifyContent: 'center' } }}
              page={page}
              count={totalPages}
              renderItem={(item) => <PaginationItem component={Link} to={toQuery(filters, item.page ?? 1)} {...item} />}
            />
          )}
        </Box>
      )}
    </>
  )
}
