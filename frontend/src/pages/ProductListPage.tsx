import Grid from '@mui/material/Grid'
import Pagination from '@mui/material/Pagination'
import PaginationItem from '@mui/material/PaginationItem'
import Typography from '@mui/material/Typography'
import { useEffect } from 'react'
import { Link, Navigate, useSearchParams } from 'react-router-dom'
import { ProductCard } from '../components/ProductCard'
import { useAppDispatch, useAppSelector } from '../store'
import { fetchProducts } from '../store/productsSlice'

/** Reads the page of the URL, which starts at 1. Anything that is not a page opens the first one. */
function pageOf(params: URLSearchParams) {
  const page = Number(params.get('page') ?? 1)
  return Number.isInteger(page) && page > 0 ? page : 1
}

export function ProductListPage() {
  const [params] = useSearchParams()
  const page = pageOf(params)
  const results = useAppSelector((state) => state.products.results)
  const dispatch = useAppDispatch()

  useEffect(() => {
    const request = dispatch(fetchProducts({ page: page - 1 }))
    return () => request.abort()
  }, [dispatch, page])

  const { number, totalPages } = results?.page ?? { number: 0, totalPages: 0 }
  // An old link can point to a page that no longer exists.
  if (page > totalPages && totalPages > 0 && number === page - 1) {
    return <Navigate to={`?page=${totalPages}`} replace />
  }

  return (
    <>
      <Typography variant="h4" component="h1" gutterBottom>
        Products
      </Typography>
      <Grid container spacing={2}>
        {results?.content.map((product) => (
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
          renderItem={(item) => <PaginationItem component={Link} to={`?page=${item.page}`} {...item} />}
        />
      )}
    </>
  )
}
