/* global window */
// Photographs the 3D dishes of the game for the notebook. Needs the dev server: node scripts/photograph-meals.mjs [address]
import { readFileSync } from 'node:fs'
import { chromium } from '@playwright/test'
import sharp from 'sharp'

const [, , address = 'http://localhost:5173'] = process.argv
const meals = readFileSync('src/shared/nature/models/meal.ts', 'utf8').match(/const MEALS.*?=\s*\{(.*)\}/)[1], ids = [...meals.matchAll(/'([a-z-]+)':/g)].map(([, id]) => id)
const browser = await chromium.launch({ channel: 'chrome', args: ['--enable-gpu', '--use-angle=d3d11'] }), page = await browser.newPage()
page.on('pageerror', ({ message }) => console.error(message))
await page.route('**/meal-studio', (route) => route.fulfill({ contentType: 'text/html', body: '<!doctype html><script type="module" src="/scripts/meal-studio.js"></script>' }))
await page.goto(`${address}/meal-studio`)
await page.waitForFunction(() => 'photograph' in window, undefined, { timeout: 60_000 })
let total = 0
for (const id of ids) {
  const url = await page.evaluate((name) => window.photograph(name), id)
  const { size } = await sharp(Buffer.from(url.split(',')[1], 'base64')).resize(384, 256).webp({ quality: 74 }).toFile(`src/widgets/journal/assets/meals/${id}.webp`)
  total += size
}
await browser.close()
console.log(`${ids.length} dishes, ${Math.round(total / 1024)} KB`)
