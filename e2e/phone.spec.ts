import { expect, test, type Locator } from '@playwright/test'
import { DEBUG_URL, enter, PATIENCE, travel } from './game'

test.beforeEach(({ hasTouch }) => test.skip(!hasTouch, 'needs a touch screen'))

/** Every one of them lies on the screen as a whole. */
async function inSight(things: Locator, count: number, wide: number) {
  await expect(things).toHaveCount(count)
  for (const thing of await things.all()) {
    const box = (await thing.boundingBox())!
    expect(box.x).toBeGreaterThanOrEqual(0)
    expect(box.x + box.width).toBeLessThanOrEqual(wide + 1)
  }
}
const middle = async (thing: Locator) => { const { y, height } = (await thing.boundingBox())!; return y + height / 2 }

test('fits upright: tabs in sight, nothing about keys, and the round map stays where it is', async ({ page }) => {
  test.slow()                                                     // the game loads twice
  const { width } = page.viewportSize()!
  await page.goto(DEBUG_URL)
  await page.getByRole('button', { name: 'Cài đặt' }).tap({ timeout: PATIENCE })
  await inSight(page.getByRole('dialog').getByRole('tab'), 4, width)
  await enter(page)
  expect(await page.evaluate(() => document.fullscreenElement !== null)).toBe(true)
  await page.getByRole('button', { name: 'Tạm dừng' }).tap()
  await inSight(page.getByRole('dialog').getByRole('tab'), 3, width)
  await expect(page.getByRole('tab', { name: 'Bàn phím' })).toBeHidden()
  await page.getByRole('button', { name: 'Chơi tiếp' }).tap()
  await page.getByRole('button', { name: 'Sổ tay', exact: true }).tap()
  await inSight(page.getByRole('navigation', { name: 'Các phần của sổ' }).getByRole('button'), 6, width)
  await page.getByRole('button', { name: 'Gấp sổ' }).tap()
  const map = page.getByRole('button', { name: 'Mở bản đồ nơi này' }), before = await middle(map)
  await page.getByRole('button', { name: /Gặp bác Tư/ }).tap()
  await expect(page.getByRole('list', { name: 'Việc đang dở' })).toBeVisible()
  expect(await middle(map)).toBeCloseTo(before, 0)
})

test('is played with a finger, held sideways', async ({ page }) => {
  await page.setViewportSize({ width: 863, height: 360 })
  await enter(page)
  await travel(page, 'Bác Tư')
  await page.getByRole('button', { name: 'Nói chuyện với bác Tư' }).tap({ timeout: PATIENCE })
  const box = page.getByRole('region', { name: 'Trò chuyện với bác Tư' })
  await expect(box).toBeVisible({ timeout: PATIENCE })
  await expect(async () => {
    if (await box.isVisible()) await box.getByRole('button').first().tap({ timeout: 500 })
    await expect(box).toBeHidden({ timeout: 150 })
  }).toPass({ timeout: PATIENCE * 2, intervals: [50] })
  const news = page.getByText('Việc mới: Câu cá với bác Tư'), prompt = page.getByRole('button', { name: 'Nói chuyện với bác Tư' })
  await expect(news).toBeVisible()
  await expect(prompt).toBeVisible()
  const over = (await news.boundingBox())!, under = (await prompt.boundingBox())!
  expect(over.y + over.height).toBeLessThanOrEqual(under.y)
})
