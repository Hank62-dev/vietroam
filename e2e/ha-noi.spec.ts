import { expect, test } from '@playwright/test'
import { enter, listen, PATIENCE, place, travel } from './game'

test.describe.configure({ timeout: 150_000 + PATIENCE * 2 })

test('talks by the lake, eats phở in the old quarter and rides around the lake', async ({ page }, { project }) => {
  test.skip(project.name === 'mobile', 'the same on a phone')
  const errors: string[] = []
  page.on('pageerror', (error) => errors.push(error.message))
  await page.addInitScript(() => localStorage.setItem('vietroam.region', 'ha-noi'))
  await enter(page)
  await expect(page.getByText('Tìm cô Nhàn')).toBeVisible()

  await travel(page, 'Cô Nhàn')
  await expect(page.getByRole('button', { name: 'Nói chuyện với cô Nhàn' })).toBeVisible({ timeout: PATIENCE })
  await page.keyboard.press('KeyE')
  await listen(page, 'Cô Nhàn')
  await expect(page.getByText('Đã tô màu 0/3 trang')).toBeVisible()

  await travel(page, 'Gọi một bát phở bò')
  await expect(page.getByRole('button', { name: 'Gọi một bát phở bò' })).toBeVisible({ timeout: PATIENCE })
  await page.keyboard.press('KeyE')
  await page.getByRole('dialog', { name: 'Phở bò' }).getByRole('button', { name: 'Ngon quá' }).click()

  await travel(page, 'Cầu Thê Húc')
  await expect.poll(async () => (await place(page)).x, { timeout: PATIENCE }).toBeGreaterThan(50)
  expect(errors).toEqual([])
})
