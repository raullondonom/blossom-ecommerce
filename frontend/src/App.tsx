import { Route, Routes } from 'react-router-dom'
import { Layout } from './components/Layout'
import { GuestRoute, ProtectedRoute } from './components/SessionRoutes'
import { PlaceholderPage } from './pages/PlaceholderPage'

export default function App() {
  return (
    <Routes>
      <Route element={<Layout />}>
        <Route path="/" element={<PlaceholderPage title="Product list" />} />
        <Route path="/products/:id" element={<PlaceholderPage title="Product detail" />} />
        <Route path="/cart" element={<PlaceholderPage title="Shopping cart" />} />
        <Route element={<ProtectedRoute />}>
          <Route path="/orders" element={<PlaceholderPage title="Order history" />} />
        </Route>
        <Route element={<GuestRoute />}>
          <Route path="/login" element={<PlaceholderPage title="Login" />} />
          <Route path="/register" element={<PlaceholderPage title="Registration" />} />
        </Route>
        <Route path="*" element={<PlaceholderPage title="Page not found" />} />
      </Route>
    </Routes>
  )
}
