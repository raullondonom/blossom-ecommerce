import { expect, test } from '@playwright/test'

test('a new customer searches, buys and gets the download', async ({ page }) => {
  await page.goto('/register')
  await page.getByLabel('Name').fill('Ana Ruiz')
  await page.getByLabel('Email').fill(`ana.${Date.now()}@example.com`)
  await page.getByLabel('Password').fill('a-long-password')
  await page.getByRole('button', { name: 'Sign up' }).click()
  await expect(page).toHaveURL('/')

  await page.getByLabel('Name').fill('java')
  await page.getByRole('button', { name: 'Search' }).click()
  // A digital product never sells out, so the test can be repeated.
  await page.getByRole('link', { name: /Java Concurrency Guide/ }).click()
  await page.getByRole('button', { name: 'Add to cart' }).click()
  await page.getByRole('link', { name: 'Cart (1)' }).click()
  await page.getByRole('button', { name: 'Place order' }).click()

  await expect(page.getByRole('alert')).toContainText('placed. Total: $15.00')
  await expect(page.getByRole('link', { name: 'Download Java Concurrency Guide' })).toBeVisible()
})

test('the order history asks for login and opens after it', async ({ page }) => {
  await page.goto('/orders')
  await expect(page).toHaveURL('/login')
  await page.getByLabel('Email').fill('customer@blossom.test')
  await page.getByLabel('Password').fill('BlossomDemo2026')
  await page.getByRole('button', { name: 'Log in' }).click()

  await expect(page.getByRole('heading', { name: 'Order history' })).toBeVisible()
  await page.reload()
  await expect(page).toHaveURL('/orders')
})
