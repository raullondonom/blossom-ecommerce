import Box from '@mui/material/Box'
import Link from '@mui/material/Link'
import Paper from '@mui/material/Paper'
import Typography from '@mui/material/Typography'
import { Link as RouterLink } from 'react-router-dom'
import type { Order } from '../types/api'
import { formatDate, formatPrice } from '../utils/format'

export function OrderCard({ order }: { order: Order }) {
  return (
    <Paper component="article" sx={{ p: 3, mb: 2 }}>
      <Box sx={{ display: 'flex', flexWrap: 'wrap', justifyContent: 'space-between', gap: 1 }}>
        <Typography variant="h6" component="h2">
          Order #{order.id}
        </Typography>
        <Typography component="time" dateTime={order.createdAt} color="textSecondary">
          {formatDate(order.createdAt)}
        </Typography>
      </Box>
      <Box component="ul" sx={{ listStyle: 'none', m: 0, p: 0 }}>
        {order.items.map((item) => (
          <Box
            key={item.productId}
            component="li"
            sx={{ display: 'flex', flexWrap: 'wrap', alignItems: 'baseline', gap: 2, py: 1 }}
          >
            <Box sx={{ flex: '1 1 200px', overflowWrap: 'anywhere' }}>
              <Link component={RouterLink} to={`/products/${item.productId}`}>
                {item.productName}
              </Link>
              <Typography variant="body2" color="textSecondary">
                {item.quantity} × {formatPrice(item.unitPrice)}
              </Typography>
            </Box>
            {item.downloadUrl && (
              <Link
                href={item.downloadUrl}
                target="_blank"
                rel="noopener noreferrer"
                aria-label={`Download ${item.productName}`}
              >
                Download
              </Link>
            )}
            <Typography sx={{ minWidth: 90, textAlign: 'right' }}>{formatPrice(item.subtotal)}</Typography>
          </Box>
        ))}
      </Box>
      <Typography variant="h6" component="p" sx={{ textAlign: 'right' }}>
        Total: {formatPrice(order.total)}
      </Typography>
    </Paper>
  )
}
