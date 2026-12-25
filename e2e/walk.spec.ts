import { expect, test, type Page } from '@playwright/test'
import { enter, place, travel } from './game'

test.describe.configure({ timeout: 150_000 })

const height = (page: Page) => async () => (await place(page)).y

test('walks with the keyboard, and travels to another zone', async ({ page }, { project }) => {
  test.skip(project.name === 'mobile', 'needs a keyboard')
  await enter(page)
  await page.keyboard.down('KeyD')
  await expect.poll(async () => (await place(page)).x, { timeout: 20_000 }).toBeGreaterThan(1.5)
  await page.keyboard.up('KeyD')

  await travel(page, 'Tháp Bà Ponagar')
  await expect.poll(async () => (await place(page)).x).toBeCloseTo(-330, 0)
  await expect(page.getByRole('status')).toHaveText('Tháp Bà Ponagar')
})

test('stands on the beach even when the scene arrives late', async ({ page }, { project }) => {
  test.skip(project.name === 'mobile', 'the same on a phone')
  // Longer than the pause between two saves: nothing may be stored about a player who is not there yet.
  await page.route('**/PlayScene*.js', async (route) => { await new Promise((done) => setTimeout(done, 9000)); await route.continue() })
  await enter(page)
  const before = await place(page)
  await page.evaluate(() => dispatchEvent(new KeyboardEvent('keydown', { key: 'ư', code: '' })))   // W with UniKey switched on
  await expect.poll(async () => (await place(page)).z, { timeout: 20_000 }).toBeLessThan(before.z - 0.4)
})

test('takes the player back after falling into the sea', async ({ page }, { project }) => {
  test.skip(project.name === 'mobile', 'needs a keyboard')
  await enter(page)
  await page.keyboard.down('ShiftLeft')
  await page.keyboard.down('KeyW')
  // Wading is fine; only deep water brings the player back to the last dry spot.
  await expect(page.getByTestId('rescue')).toHaveClass(/opacity-100/, { timeout: 60_000 })
  await page.keyboard.up('KeyW')
  // On a slow machine the key is let go a little after coming back, so the feet may be wet again.
  await expect(page.getByTestId('rescue')).not.toHaveClass(/opacity-100/, { timeout: 20_000 })
  await expect.poll(height(page), { timeout: 20_000 }).toBeGreaterThan(-0.3)
})

test('takes the cable car, and sees the bay from above', async ({ page }, { project }) => {
  test.skip(project.name === 'mobile', 'the same on a phone')
  await enter(page)
  await travel(page, 'Sân ga: station-town')
  await expect(page.getByRole('button', { name: 'Đi cáp treo tới ga Hòn Tre' })).toBeVisible({ timeout: 20_000 })
  await page.keyboard.press('KeyE')
  await expect(page.getByText(/Đang tới ga Hòn Tre/)).toBeVisible({ timeout: 60_000 })
  await expect(page.getByLabel('Đi nhanh')).toBeHidden()
  await expect.poll(height(page), { timeout: 60_000 }).toBeGreaterThan(20)

  // Taking pictures on the way
  await page.keyboard.press('KeyP')
  await page.getByRole('button', { name: 'Chụp' }).click({ timeout: 20_000 })
  await expect(page.getByText(/Đã cất vào album|Ghi vào sổ/)).toBeAttached({ timeout: 60_000 })
  await page.keyboard.press('KeyP')
  await expect(page.getByText(/Đang tới ga Hòn Tre/)).toBeVisible()

  // Whoever leaves on the way starts again from the platform.
  await page.getByRole('button', { name: 'Tạm dừng' }).click()
  await page.getByRole('button', { name: 'Về màn đầu' }).click()
  await page.getByRole('button', { name: 'Tiếp tục hành trình' }).click()
  await expect.poll(async () => (await place(page)).x, { timeout: 20_000 }).toBeCloseTo(230, 0)
  await expect.poll(height(page)).toBeLessThan(6)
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
