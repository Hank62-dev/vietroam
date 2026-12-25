import { defineConfig, devices } from '@playwright/test'

const PORT = 4173

export default defineConfig({
  testDir: 'e2e',
  forbidOnly: !!process.env.CI,
  reporter: process.env.CI ? [['github'], ['html', { open: 'never' }]] : 'list',
  use: { baseURL: `http://localhost:${PORT}`, trace: 'retain-on-failure', channel: process.env.CI ? undefined : 'chrome' },
  // Locally the installed Chrome is used, so that no extra browser has to be downloaded.
  projects: [
    { name: 'desktop', use: { ...devices['Desktop Chrome'] } },
    { name: 'mobile', use: { ...devices['Pixel 7'] } },
  ],
  // Tests run against the production build: run `pnpm build` first.
  webServer: { command: `pnpm preview --port ${PORT} --strictPort`, port: PORT, reuseExistingServer: !process.env.CI },
})
