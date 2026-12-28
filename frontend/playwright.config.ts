import { defineConfig } from '@playwright/test'

/** Runs against the shop started with Docker, in the Chrome already installed. */
export default defineConfig({
  testDir: 'e2e',
  use: { baseURL: process.env.E2E_URL ?? 'http://localhost:8081', channel: 'chrome' },
})
