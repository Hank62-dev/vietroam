import { expect, test } from '@playwright/test'
import { DEBUG_URL, PATIENCE } from './game'

test.describe.configure({ timeout: 150_000 + PATIENCE * 2 })

test('tells the story from the loft to the beach, and can tell it again', async ({ page }) => {
  const errors: string[] = []
  page.on('pageerror', (error) => errors.push(error.message))
  await page.goto(`${DEBUG_URL}&intro`)
  await page.getByRole('button', { name: 'Bắt đầu hành trình' }).click({ timeout: PATIENCE })
  await expect(page.getByText('An dọn xong căn gác')).toBeVisible({ timeout: PATIENCE })
  await expect(page.getByLabel('Đi nhanh')).toBeHidden()
  // Enter goes on to the next picture, wipes the dust off the cover, and turns to the map.
  const film = page.locator('section canvas')
  await expect(async () => {
    if (await film.count()) await page.keyboard.press('Enter')
    await expect(film).toHaveCount(0, { timeout: 1200 })
  }).toPass({ timeout: 60_000 })
  // The flight along the shore can be cut short as well.
  await page.getByRole('button', { name: 'Bỏ qua' }).click({ timeout: PATIENCE })
  await expect(page.getByText('Mở Sổ Tay Di Sản xem ông để lại gì')).toBeVisible({ timeout: PATIENCE })

  await page.getByRole('button', { name: 'Tạm dừng' }).click()
  await page.getByRole('button', { name: 'Về màn đầu' }).click()
  await page.getByRole('button', { name: 'Xem lại mở đầu' }).click()
  await expect(page.getByText('An dọn xong căn gác')).toBeVisible({ timeout: PATIENCE })
  await page.getByRole('button', { name: 'Bỏ qua' }).click()
  await expect(page.getByLabel('Đi nhanh')).toBeVisible({ timeout: PATIENCE })
  expect(errors).toEqual([])
})
