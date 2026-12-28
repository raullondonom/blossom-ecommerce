import Box from '@mui/material/Box'
import Card from '@mui/material/Card'
import CardActionArea from '@mui/material/CardActionArea'
import CardContent from '@mui/material/CardContent'
import Typography from '@mui/material/Typography'
import { Link, useLocation } from 'react-router-dom'
import type { Product } from '../types/api'
import { CATEGORY_LABELS, formatPrice } from '../utils/format'
import { Availability } from './Availability'

export function ProductCard({ product }: { product: Product }) {
  const { search } = useLocation()
  return (
    <Card sx={{ height: '100%' }}>
      <CardActionArea
        component={Link}
        to={`/products/${product.id}`}
        state={{ catalog: search }}
        sx={{ height: '100%' }}
      >
        <CardContent sx={{ display: 'flex', flexDirection: 'column', height: '100%' }}>
          <Typography variant="overline" color="text.secondary">
            {CATEGORY_LABELS[product.category]}
          </Typography>
          <Typography variant="h6" component="h2" sx={{ flexGrow: 1, overflowWrap: 'anywhere' }}>
            {product.name}
          </Typography>
          <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mt: 2 }}>
            <Typography variant="h6" component="p" color="primary">
              {formatPrice(product.price)}
            </Typography>
            <Availability product={product} />
          </Box>
        </CardContent>
      </CardActionArea>
    </Card>
  )
}
