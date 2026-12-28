import Box from '@mui/material/Box'
import Card from '@mui/material/Card'
import CardContent from '@mui/material/CardContent'
import Grid from '@mui/material/Grid'
import Paper from '@mui/material/Paper'
import Skeleton from '@mui/material/Skeleton'
import Stack from '@mui/material/Stack'
import Typography from '@mui/material/Typography'
import { Loading } from './PageStates'

/** Same number of products as a page of the API. */
const PRODUCTS = 12

/** Outline of the product list. Like the others here, it keeps the size of the real content, so nothing moves later. */
export function ProductListSkeleton() {
  return (
    <Loading>
      <Grid container spacing={2}>
        {Array.from({ length: PRODUCTS }, (_, index) => (
          <Grid key={index} size={{ xs: 12, sm: 6, md: 4 }}>
            <Card>
              <CardContent sx={{ '&:last-child': { pb: 2 } }}>
                <Typography variant="overline" component="div">
                  <Skeleton width="35%" />
                </Typography>
                <Typography variant="h6" component="div">
                  <Skeleton width="70%" />
                </Typography>
                <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mt: 2 }}>
                  <Typography variant="h6" component="div">
                    <Skeleton width={70} />
                  </Typography>
                  <Skeleton variant="rounded" width={70} height={24} />
                </Box>
              </CardContent>
            </Card>
          </Grid>
        ))}
      </Grid>
    </Loading>
  )
}

export function ProductDetailSkeleton() {
  return (
    <Loading>
      <Paper sx={{ p: { xs: 2, sm: 3 } }}>
        <Stack spacing={2}>
          <Typography variant="overline" component="div">
            <Skeleton width={100} />
          </Typography>
          <Typography variant="h4" component="div" gutterBottom>
            <Skeleton width="50%" />
          </Typography>
          <Typography variant="h5" component="div">
            <Skeleton width={90} />
          </Typography>
          <Skeleton variant="rounded" width={70} height={24} />
          <Typography component="div">
            <Skeleton width="80%" />
          </Typography>
          <Typography component="div">
            <Skeleton width={120} />
          </Typography>
          <Skeleton variant="rounded" width={130} height={36} />
        </Stack>
      </Paper>
    </Loading>
  )
}

export function OrdersSkeleton({ orders }: { orders: number }) {
  return (
    <Loading>
      {Array.from({ length: orders }, (_, index) => (
        <Paper key={index} sx={{ p: { xs: 2, sm: 3 }, mb: 2 }}>
          <Box sx={{ display: 'flex', justifyContent: 'space-between' }}>
            <Typography variant="h6" component="div">
              <Skeleton width={90} />
            </Typography>
            <Typography component="div">
              <Skeleton width={140} />
            </Typography>
          </Box>
          <Box sx={{ display: 'flex', justifyContent: 'space-between', py: 1 }}>
            <Box>
              <Typography component="div" sx={{ py: 0.5 }}>
                <Skeleton width={160} />
              </Typography>
              <Typography variant="body2" component="div">
                <Skeleton width={80} />
              </Typography>
            </Box>
            <Typography component="div" sx={{ py: 0.5 }}>
              <Skeleton width={60} />
            </Typography>
          </Box>
          <Typography variant="h6" component="div">
            <Skeleton width={120} sx={{ ml: 'auto' }} />
          </Typography>
        </Paper>
      ))}
    </Loading>
  )
}
