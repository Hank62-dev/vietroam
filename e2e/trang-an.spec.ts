import { expect, test } from '@playwright/test'
import { enter, listen, PATIENCE, place, travel } from './game'

test.describe.configure({ timeout: 180_000 + PATIENCE * 4 })

test('is rowed through the cave to the temple, and eats by the landing', async ({ page }, { project }) => {
  test.skip(project.name === 'mobile', 'the same on a phone')
  const errors: string[] = []
  page.on('pageerror', (error) => errors.push(error.message))
  await page.addInitScript(() => localStorage.setItem('vietroam.region', 'trang-an'))
  await enter(page)
  await expect(page.getByText('tìm cô Ngần')).toBeVisible()

  await travel(page, 'Cô Ngần')
  await expect(page.getByRole('button', { name: 'Nói chuyện với cô Ngần' })).toBeVisible({ timeout: PATIENCE })
  await page.keyboard.press('KeyE')
  await listen(page, 'Cô Ngần')
  await expect(page.getByLabel('Đã tô màu 0/3 trang')).toBeVisible()

  await travel(page, 'Bến: Bến thuyền')
  await expect(page.getByRole('button', { name: 'Lên thuyền đi phủ Khống' })).toBeVisible({ timeout: PATIENCE })
  await page.keyboard.press('KeyE')
  await expect(page.getByRole('button', { name: 'Lên bờ' })).toBeVisible({ timeout: 110_000 + PATIENCE })
  await page.keyboard.press('KeyE')
  await expect.poll(async () => (await place(page)).z, { timeout: PATIENCE }).toBeLessThan(-124)

  await travel(page, 'Gọi một đĩa cơm cháy')
  await expect(page.getByRole('button', { name: 'Gọi một đĩa cơm cháy' })).toBeVisible({ timeout: PATIENCE })
  await page.keyboard.press('KeyE')
  await page.getByRole('dialog', { name: 'Cơm cháy' }).getByRole('button', { name: 'Ngon quá' }).click()
  expect(errors).toEqual([])
})
