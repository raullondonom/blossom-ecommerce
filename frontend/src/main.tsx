import CssBaseline from '@mui/material/CssBaseline'
import { ThemeProvider } from '@mui/material/styles'
import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import { Provider } from 'react-redux'
import { BrowserRouter } from 'react-router-dom'
import App from './App'
import { makeStore } from './store'
import { loadCart, persistCart } from './store/cartStorage'
import { followOtherTabs } from './store/otherTabs'
import { loadAuth, persistSession } from './store/sessionStorage'
import { theme } from './theme'

const store = makeStore({ auth: loadAuth(), cart: loadCart() })
persistSession(store)
persistCart(store)
followOtherTabs(store)

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <Provider store={store}>
      <ThemeProvider theme={theme}>
        <CssBaseline />
        <BrowserRouter>
          <App />
        </BrowserRouter>
      </ThemeProvider>
    </Provider>
  </StrictMode>,
)
