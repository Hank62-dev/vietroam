import { defineConfig, devices } from '@playwright/test'

const PORT = 4173

// Drawing without a graphics card takes seconds per test, so the real one is used where there is one. SOFTWARE=1 shows what CI goes through.
const card = process.env.SOFTWARE ? ['--use-angle=swiftshader', '--enable-unsafe-swiftshader'] : process.platform === 'win32' ? ['--enable-gpu', '--use-angle=d3d11'] : []
const browser = process.env.CI ? {} : { channel: 'chrome', launchOptions: { args: card } }

export default defineConfig({
  testDir: 'e2e',
  forbidOnly: !!process.env.CI,
  // Two pictures at a time are too many for a processor that has to paint them itself.
  workers: process.env.CI ? 1 : 2,
  reporter: process.env.CI ? [['github'], ['html', { open: 'never' }]] : 'list',
  use: { baseURL: `http://localhost:${PORT}`, trace: 'retain-on-failure', ...browser },
  // Locally the installed Chrome is used, so that no extra browser has to be downloaded.
  projects: [
    { name: 'desktop', use: { ...devices['Desktop Chrome'], viewport: { width: 1024, height: 576 } } },
    { name: 'mobile', use: { ...devices['Pixel 7'] } },
  ],
  // Tests run against the production build: run `pnpm build` first.
  webServer: { command: `pnpm preview --port ${PORT} --strictPort`, port: PORT, reuseExistingServer: !process.env.CI },
})
