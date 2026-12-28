import Link from '@mui/material/Link'
import Typography from '@mui/material/Typography'
import { Link as RouterLink, useLocation } from 'react-router-dom'
import { register } from '../api/auth'
import { AuthForm } from '../components/AuthForm'
import { validateRegistration } from '../utils/validation'

export function RegisterPage() {
  const { state } = useLocation()

  return (
    <AuthForm
      title="Sign up"
      fields={[
        { name: 'name', label: 'Name', type: 'text', autoComplete: 'name' },
        { name: 'email', label: 'Email', type: 'email', autoComplete: 'email' },
        { name: 'password', label: 'Password', type: 'password', autoComplete: 'new-password' },
      ]}
      validate={validateRegistration}
      submit={register}
    >
      <Typography>
        Already have an account?{' '}
        <Link component={RouterLink} to="/login" state={state}>
          Log in
        </Link>
      </Typography>
    </AuthForm>
  )
}
