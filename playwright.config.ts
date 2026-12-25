import { defineConfig, devices } from '@playwright/test'

const PORT = 4173

// Drawing without a graphics card takes seconds per test, so the real one is used where there is one. SOFTWARE=1 shows what CI goes through.
const card = process.env.SOFTWARE ? ['--use-angle=swiftshader', '--enable-unsafe-swiftshader'] : process.platform === 'win32' ? ['--enable-gpu', '--use-angle=d3d11'] : []
const chrome = process.env.CI ? {} : { channel: 'chrome', launchOptions: { args: card } }

/** What has to work in every browser: the picture appears, the game starts, and settings are kept. */
const BASICS = /(title|settings)\.spec\.ts/

export default defineConfig({
  testDir: 'e2e',
  forbidOnly: !!process.env.CI,
  // Two pictures at a time are too many for a processor that has to paint them itself.
  workers: process.env.CI ? 1 : 2,
  reporter: process.env.CI ? [['github'], ['html', { open: 'never' }]] : 'list',
  // A machine without a graphics card needs a while for what is otherwise there at once.
  expect: { timeout: process.env.CI || process.env.SOFTWARE ? 30_000 : 5_000 },
  use: { baseURL: `http://localhost:${PORT}`, trace: 'retain-on-failure' },
  // Locally the installed Chrome is used, so that no extra browser has to be downloaded.
  projects: [
    { name: 'desktop', use: { ...devices['Desktop Chrome'], viewport: { width: 1024, height: 576 }, ...chrome } },
    { name: 'mobile', use: { ...devices['Pixel 7'], ...chrome } },
    { name: 'edge', testMatch: BASICS, use: { ...devices['Desktop Edge'], ...chrome, channel: 'msedge' } },
    // Only in CI, which downloads them. WebKit is what Safari is made of. Firefox has no WebGL there without a window.
    { name: 'firefox', testMatch: BASICS, use: { ...devices['Desktop Firefox'], viewport: { width: 800, height: 500 }, headless: false, launchOptions: { firefoxUserPrefs: { 'webgl.force-enabled': true } } } },
    { name: 'webkit', testMatch: BASICS, use: { ...devices['Desktop Safari'], viewport: { width: 800, height: 500 } } },
  ],
  // Tests run against the production build: run `pnpm build` first.
  webServer: { command: `pnpm preview --port ${PORT} --strictPort`, port: PORT, reuseExistingServer: !process.env.CI },
})
