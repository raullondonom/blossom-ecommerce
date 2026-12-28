import Alert from '@mui/material/Alert'
import Box from '@mui/material/Box'
import Button from '@mui/material/Button'
import CircularProgress from '@mui/material/CircularProgress'
import Fade from '@mui/material/Fade'
import Typography from '@mui/material/Typography'
import { useState } from 'react'
import { Link } from 'react-router-dom'
import type { ApiError } from '../api/errors'

/** Appears only if the answer takes a while, so fast ones do not make it blink. */
export function Loading() {
  return (
    <Fade in style={{ transitionDelay: '300ms' }}>
      <Box sx={{ textAlign: 'center', py: 6 }}>
        <CircularProgress aria-label="Loading" />
      </Box>
    </Fade>
  )
}

interface LoadErrorProps {
  error: ApiError
  /** Replaces the message of the error. */
  message?: string
  onRetry: () => void
}

/** Explains a failure. It offers to try again only when that can help. */
export function LoadError({ error, message, onRetry }: LoadErrorProps) {
  // Each failure is a new error, so the same one means that the last attempt has no answer yet.
  const [retried, setRetried] = useState<ApiError | null>(null)

  function retry() {
    setRetried(error)
    onRetry()
  }

  return (
    <Alert
      severity="error"
      sx={{ mb: 2 }}
      action={
        error.temporary && (
          <Button color="inherit" size="small" onClick={retry}>
            {retried === error ? 'Trying…' : 'Try again'}
          </Button>
        )
      }
    >
      {message ?? error.message}
    </Alert>
  )
}

/** Says that there is nothing to show and leads to the catalog. */
export function EmptyState({ message }: { message: string }) {
  return (
    <>
      <Typography gutterBottom>{message}</Typography>
      <Button component={Link} to="/" variant="contained">
        See products
      </Button>
    </>
  )
}
