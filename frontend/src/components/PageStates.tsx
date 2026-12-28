import Alert from '@mui/material/Alert'
import Box from '@mui/material/Box'
import Button from '@mui/material/Button'
import Fade from '@mui/material/Fade'
import Typography from '@mui/material/Typography'
import { type ReactNode, useState } from 'react'
import { Link } from 'react-router-dom'
import type { ApiError } from '../api/errors'

/** Shows the outline of the content only if the answer takes a while, so fast ones do not make it blink. */
export function Loading({ children }: { children: ReactNode }) {
  return (
    // The delay is also needed with less motion, and a fade moves nothing.
    <Fade in disablePrefersReducedMotion style={{ transitionDelay: '300ms' }}>
      <Box role="progressbar" aria-label="Loading">
        {children}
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
