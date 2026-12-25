import { expect, test, type Page } from '@playwright/test'
import { DEBUG_URL, PATIENCE } from './game'

test.describe.configure({ timeout: 90_000 + PATIENCE * 2 })

/** Counts clearly different colours in the middle of the canvas: a blank or failed scene has one. */
async function coloursOnCanvas(page: Page) {
  const shot = (await page.locator('canvas').screenshot()).toString('base64')
  return page.evaluate(async (data) => {
    const image = new Image()
    image.src = `data:image/png;base64,${data}`
    await image.decode()
    const canvas = document.createElement('canvas')
    canvas.width = canvas.height = 48
    const context = canvas.getContext('2d')!
    context.drawImage(image, 0, 0, 48, 48)
    const pixels = context.getImageData(0, 0, 48, 48).data, seen = new Set<string>()
    for (let i = 0; i < pixels.length; i += 4) seen.add([pixels[i], pixels[i + 1], pixels[i + 2]].map((v) => v! >> 5).join())
    return seen.size
  }, shot)
}

test('opens on a live 3D bay, lets the player in and back out', async ({ page }) => {
  const errors: string[] = []
  page.on('pageerror', (error) => errors.push(error.message))
  page.on('console', (message) => { if (message.type() === 'error') errors.push(message.text()) })

  await page.goto(DEBUG_URL)
  await expect(page.getByRole('heading', { name: /VietRoam/ })).toBeVisible()
  const start = page.getByRole('button', { name: 'Bắt đầu hành trình' })
  await expect(start).toBeEnabled({ timeout: PATIENCE })
  await expect(page.getByTestId('debug-panel')).toContainText('Draw call')
  expect(await coloursOnCanvas(page)).toBeGreaterThan(12)

  await start.click()
  await expect(page.getByLabel('Đi nhanh')).toBeVisible({ timeout: PATIENCE })
  await page.getByRole('button', { name: 'Tạm dừng' }).click()
  await page.getByRole('button', { name: 'Về màn đầu' }).click()
  // Having set foot on the beach is already something to go on with.
  await expect(page.getByRole('button', { name: 'Tiếp tục hành trình' })).toBeVisible()
  expect(errors).toEqual([])
})

test('says so when the browser takes the graphics card away, and goes on when it comes back', async ({ page }) => {
  await page.goto(DEBUG_URL)
  await expect(page.getByRole('button', { name: 'Bắt đầu hành trình' })).toBeEnabled({ timeout: PATIENCE })
  const card = await page.evaluateHandle(() => document.querySelector('canvas')!.getContext('webgl2')!.getExtension('WEBGL_lose_context')!)
  await card.evaluate((extension) => extension.loseContext())
  await expect(page.getByRole('alertdialog', { name: 'Hình 3D vừa bị dừng' })).toBeVisible()
  await card.evaluate((extension) => extension.restoreContext())
  await expect(page.getByRole('alertdialog')).toBeHidden()
  await expect.poll(() => coloursOnCanvas(page), { timeout: PATIENCE }).toBeGreaterThan(12)
})

test('explains itself when the browser has no WebGL 2', async ({ page }) => {
  await page.addInitScript(() => {
    const original = HTMLCanvasElement.prototype.getContext as (...args: unknown[]) => unknown
    HTMLCanvasElement.prototype.getContext = function (this: HTMLCanvasElement, type: string, ...rest: unknown[]) {
      return type === 'webgl2' ? null : original.call(this, type, ...rest)
    } as typeof HTMLCanvasElement.prototype.getContext
  })
  await page.goto('/')
  await expect(page.getByRole('heading', { name: /chưa chạy được/ })).toBeVisible()
})
