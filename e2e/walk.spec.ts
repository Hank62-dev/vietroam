import { expect, test, type Page } from '@playwright/test'
import { enter, place } from './game'

test.describe.configure({ timeout: 90_000 })

const height = (page: Page) => async () => (await place(page)).y

test('walks with the keyboard, and travels to another zone', async ({ page }, { project }) => {
  test.skip(project.name === 'mobile', 'needs a keyboard')
  await enter(page)
  await page.keyboard.down('KeyD')
  await expect.poll(async () => (await place(page)).x, { timeout: 20_000 }).toBeGreaterThan(1.5)
  await page.keyboard.up('KeyD')

  await page.getByLabel('Đi nhanh').selectOption({ label: 'Tháp Bà Ponagar' })
  await expect.poll(async () => (await place(page)).x).toBeCloseTo(-330, 0)
  await expect(page.getByRole('status')).toHaveText('Tháp Bà Ponagar')
})

test('takes the player back after falling into the sea', async ({ page }, { project }) => {
  test.skip(project.name === 'mobile', 'needs a keyboard')
  await enter(page)
  await page.getByLabel('Đi nhanh').selectOption({ label: 'Trụ cáp giữa vịnh' })
  await expect.poll(height(page)).toBeGreaterThan(55)
  await page.keyboard.down('ShiftLeft')
  await page.keyboard.down('KeyW')
  await expect.poll(height(page), { timeout: 20_000, intervals: [100] }).toBeLessThan(50)
  await page.keyboard.up('KeyW')
  await expect.poll(height(page), { timeout: 20_000 }).toBeGreaterThan(55)
})

test('walks with a thumb on the left of the screen', async ({ page }, { project }) => {
  test.skip(project.name !== 'mobile', 'needs a touch screen')
  await enter(page)
  await expect(page.getByRole('button', { name: 'Nhảy' })).toBeVisible()
  const touch = await page.context().newCDPSession(page), send = (type: 'touchStart' | 'touchMove' | 'touchEnd', points: { x: number; y: number }[]) => touch.send('Input.dispatchTouchEvent', { type, touchPoints: points })
  await send('touchStart', [{ x: 90, y: 500 }])
  await send('touchMove', [{ x: 150, y: 500 }])
  await expect.poll(async () => (await place(page)).x, { timeout: 20_000 }).toBeGreaterThan(1.5)
  await send('touchEnd', [])
})
