import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { MemoryRouter } from 'react-router-dom'
import App from './App'

test('navigates from the product list to the cart', async () => {
  render(
    <MemoryRouter>
      <App />
    </MemoryRouter>,
  )
  expect(screen.getByRole('heading', { name: 'Product list' })).toBeInTheDocument()

  await userEvent.click(screen.getByRole('link', { name: 'Cart' }))
  expect(screen.getByRole('heading', { name: 'Shopping cart' })).toBeInTheDocument()
})
