import { expect, test } from '@playwright/test'
import { enter, listen, PATIENCE, place, travel } from './game'

test.describe.configure({ timeout: 180_000 + PATIENCE * 2 })

test('sails from Ti Tốp to the cave, and eats in the floating village', async ({ page }, { project }) => {
  test.skip(project.name === 'mobile', 'the same on a phone')
  const errors: string[] = []
  page.on('pageerror', (error) => errors.push(error.message))
  await page.addInitScript(() => localStorage.setItem('vietroam.region', 'ha-long'))
  await enter(page)
  await expect(page.getByText('tìm chú Hải')).toBeVisible()

  await travel(page, 'Chú Hải')
  await expect(page.getByRole('button', { name: 'Nói chuyện với chú Hải' })).toBeVisible({ timeout: PATIENCE })
  await page.keyboard.press('KeyE')
  await listen(page, 'Chú Hải')
  await expect(page.getByLabel('Đã tô màu 0/3 trang')).toBeVisible()

  await travel(page, 'Bến: Bến Ti Tốp')
  await expect(page.getByRole('button', { name: 'Lên thuyền đi hang Sửng Sốt' })).toBeVisible({ timeout: PATIENCE })
  await page.keyboard.press('KeyE')
  await expect(page.getByText(/Đang tới Hang Sửng Sốt, còn \d+ m/)).toBeVisible()
  await expect(page.getByRole('button', { name: 'Lên bờ' })).toBeVisible({ timeout: 90_000 + PATIENCE })
  await page.keyboard.press('KeyE')
  await expect.poll(async () => (await place(page)).x, { timeout: PATIENCE }).toBeLessThan(-190)

  await travel(page, 'Gọi một đĩa chả mực')
  await expect(page.getByRole('button', { name: 'Gọi một đĩa chả mực' })).toBeVisible({ timeout: PATIENCE })
  await page.keyboard.press('KeyE')
  await page.getByRole('dialog', { name: 'Chả mực' }).getByRole('button', { name: 'Ngon quá' }).click()
  expect(errors).toEqual([])
})
