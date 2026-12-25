import { expect, test, type Page } from '@playwright/test'

test.describe.configure({ timeout: 60_000 })

/** The player's place as the debug panel shows it: x / height / z. */
async function place(page: Page) {
  const text = await page.getByTestId('debug-panel').innerText()
  const [x, y, z] = text.match(/(-?[\d.]+) \/ (-?[\d.]+) \/ (-?[\d.]+)/)!.slice(1).map(Number)
  return { x: x!, y: y!, z: z! }
}
const height = (page: Page) => async () => (await place(page)).y

async function enter(page: Page) {
  await page.goto('/?debug')
  const start = page.getByRole('button', { name: 'Bắt đầu hành trình' })
  await expect(start).toBeEnabled({ timeout: 25_000 })
  await start.click()
  // Standing on the sand means physics has loaded.
  await expect.poll(async () => (await place(page)).z, { timeout: 20_000 }).toBeCloseTo(20, 0)
}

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
