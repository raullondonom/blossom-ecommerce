import Alert from '@mui/material/Alert'
import Link from '@mui/material/Link'
import Typography from '@mui/material/Typography'
import { Link as RouterLink, useLocation } from 'react-router-dom'
import { login } from '../api/auth'
import { AuthForm } from '../components/AuthForm'
import { useAppSelector } from '../store'
import { validateLogin } from '../utils/validation'

export function LoginPage() {
  const expired = useAppSelector((state) => state.auth.expired)
  const { state } = useLocation()

  return (
    <>
      {expired && (
        <Alert severity="info" sx={{ maxWidth: 420, mx: 'auto', mb: 2 }}>
          Your session has expired. Log in again to continue.
        </Alert>
      )}
      <AuthForm
        title="Log in"
        fields={[
          { name: 'email', label: 'Email', type: 'email', autoComplete: 'email' },
          { name: 'password', label: 'Password', type: 'password', autoComplete: 'current-password' },
        ]}
        validate={validateLogin}
        submit={login}
      >
        <Typography>
          New here?{' '}
          <Link component={RouterLink} to="/register" state={state}>
            Create an account
          </Link>
        </Typography>
      </AuthForm>
    </>
  )
}
