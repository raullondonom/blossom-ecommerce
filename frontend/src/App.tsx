import AppBar from '@mui/material/AppBar'
import Button from '@mui/material/Button'
import Container from '@mui/material/Container'
import Toolbar from '@mui/material/Toolbar'
import { Link, Route, Routes } from 'react-router-dom'
import { PlaceholderPage } from './pages/PlaceholderPage'

const NAV_LINKS = [
  { to: '/', label: 'Products' },
  { to: '/cart', label: 'Cart' },
  { to: '/orders', label: 'Orders' },
  { to: '/login', label: 'Log in' },
  { to: '/register', label: 'Sign up' },
]

export default function App() {
  return (
    <>
      <AppBar position="static">
        <Toolbar component="nav" sx={{ flexWrap: 'wrap' }}>
          {NAV_LINKS.map(({ to, label }) => (
            <Button key={to} component={Link} to={to} color="inherit">
              {label}
            </Button>
          ))}
        </Toolbar>
      </AppBar>
      <Container component="main" sx={{ py: 3 }}>
        <Routes>
          <Route path="/" element={<PlaceholderPage title="Product list" />} />
          <Route path="/products/:id" element={<PlaceholderPage title="Product detail" />} />
          <Route path="/cart" element={<PlaceholderPage title="Shopping cart" />} />
          <Route path="/orders" element={<PlaceholderPage title="Order history" />} />
          <Route path="/login" element={<PlaceholderPage title="Login" />} />
          <Route path="/register" element={<PlaceholderPage title="Registration" />} />
          <Route path="*" element={<PlaceholderPage title="Page not found" />} />
        </Routes>
      </Container>
    </>
  )
}
