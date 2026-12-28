import { Navigate, Outlet, useLocation } from 'react-router-dom'
import { useAppSelector } from '../store'

/** Shows its pages only with a session. Otherwise it opens the login and remembers the page. */
export function ProtectedRoute() {
  const session = useAppSelector((state) => state.auth.session)
  const { pathname, search } = useLocation()
  return session ? <Outlet /> : <Navigate to="/login" replace state={{ from: pathname + search }} />
}

/** Shows its pages only without a session. After signing in, it returns to the remembered page. */
export function GuestRoute() {
  const session = useAppSelector((state) => state.auth.session)
  const { state } = useLocation()
  return session ? <Navigate to={state?.from ?? '/'} replace /> : <Outlet />
}
