import AppBar from '@mui/material/AppBar'
import Box from '@mui/material/Box'
import Button from '@mui/material/Button'
import Container from '@mui/material/Container'
import Toolbar from '@mui/material/Toolbar'
import Typography from '@mui/material/Typography'
import { Link, Outlet, useLocation } from 'react-router-dom'
import { useAppDispatch, useAppSelector } from '../store'
import { logout } from '../store/authSlice'
import { selectCount } from '../store/cartSlice'
import { ScrollToTop } from './ScrollToTop'

function NavLink({ to, label, state }: { to: string; label: string; state?: unknown }) {
  return (
    <Button component={Link} to={to} state={state} color="inherit">
      {label}
    </Button>
  )
}

/** Navigation bar shared by every page. Its links depend on the session. */
export function Layout() {
  const units = useAppSelector(selectCount)
  const buying = useAppSelector((state) => state.cart.status === 'loading')
  const user = useAppSelector((state) => state.auth.session?.user)
  // Keeps the page to return to when the visitor moves between login and registration.
  const { state } = useLocation()
  const dispatch = useAppDispatch()

  return (
    <>
      <ScrollToTop />
      <AppBar position="static">
        <Toolbar component="nav" sx={{ flexWrap: 'wrap' }}>
          <NavLink to="/" label="Products" />
          <NavLink to="/cart" label={units > 0 ? `Cart (${units})` : 'Cart'} />
          {user && <NavLink to="/orders" label="Orders" />}
          <Box sx={{ display: 'flex', alignItems: 'center', ml: 'auto', minWidth: 0 }}>
            {user ? (
              <>
                <Typography noWrap sx={{ maxWidth: 200, mr: 1 }}>
                  {user.name}
                </Typography>
                {/* The answer to a purchase must arrive in the same session that sent it. */}
                <Button color="inherit" sx={{ flexShrink: 0 }} disabled={buying} onClick={() => dispatch(logout())}>
                  Log out
                </Button>
              </>
            ) : (
              <>
                <NavLink to="/login" label="Log in" state={state} />
                <NavLink to="/register" label="Sign up" state={state} />
              </>
            )}
          </Box>
        </Toolbar>
      </AppBar>
      <Container component="main" sx={{ py: 3 }}>
        <Outlet />
      </Container>
    </>
  )
}
