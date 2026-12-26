import { expect, test, type Page } from '@playwright/test'
import { enter, listen, PATIENCE, travel } from './game'

test.describe.configure({ timeout: 240_000 + PATIENCE * 5 })

const press = async (page: Page, prompt: string) => {
  await expect(page.getByRole('button', { name: prompt })).toBeVisible({ timeout: PATIENCE })
  await page.keyboard.press('KeyE')
}
const talk = async (page: Page) => { await travel(page, 'Cô Ngần'); await press(page, 'Nói chuyện với cô Ngần'); await listen(page, 'Cô Ngần') }

test('helps the guide, who then shows where grandfather sat', async ({ page }, { project }) => {
  test.skip(project.name === 'mobile', 'the same on a phone')
  const errors: string[] = []
  page.on('pageerror', (error) => errors.push(error.message))
  await page.addInitScript(() => localStorage.setItem('vietroam.region', 'trang-an'))
  await enter(page)
  // The one line beside the round map unfolds into everything that is left to do.
  const list = page.getByRole('list', { name: 'Việc đang dở' }), unfold = () => page.locator('button[aria-expanded="false"]').click()
  await expect(list).toBeHidden()
  await talk(page)
  await unfold()
  await expect(list.getByText('Hỏi chuyện chị Thơm')).toBeVisible()

  // Nobody has shown the way yet, so there is nothing to photograph at the place itself.
  await travel(page, 'Góc vẽ: Đầm nước lúc sớm')
  await expect(page.getByRole('button', { name: 'Giơ máy ảnh lên' })).toBeHidden()

  for (const place of [1, 2, 3, 4]) {
    await travel(page, `Việc: Dọn bến thuyền cùng cô Ngần, chỗ ${place}`)
    await press(page, 'Nhặt rác')
    await expect(list.getByText(place < 4 ? `${place}/4` : 'Việc đã tròn, về gặp cô Ngần nhé.')).toBeVisible({ timeout: PATIENCE })
  }
  await talk(page)
  await unfold()
  await expect(list.getByText('Tìm góc vẽ “Đầm nước lúc sớm”')).toBeVisible()
  await travel(page, 'Góc vẽ: Đầm nước lúc sớm')
  await expect(page.getByRole('button', { name: 'Giơ máy ảnh lên' })).toBeVisible({ timeout: PATIENCE })
  expect(errors).toEqual([])
})
