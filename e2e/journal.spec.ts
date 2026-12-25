import { expect, test } from '@playwright/test'
import { enter } from './game'

test.describe.configure({ timeout: 150_000 })

test('finds the journal, matches a drawing, sees it in colour, and keeps it after a reload', async ({ page }, { project }) => {
  const errors: string[] = []
  page.on('pageerror', (error) => errors.push(error.message))
  const touch = project.name === 'mobile'
  await enter(page)

  // The old book on the crate
  await page.getByLabel('Đi nhanh').selectOption({ label: 'Cuốn sổ' })
  await expect(page.getByRole('button', { name: 'Mở cuốn sổ cũ' })).toBeVisible({ timeout: 20_000 })
  if (touch) await page.getByRole('button', { name: 'Mở cuốn sổ cũ' }).tap()
  else await page.keyboard.press('KeyE')
  const journal = page.getByRole('dialog', { name: 'Sổ Tay Di Sản' })
  await expect(journal.getByTestId('pencil')).toBeVisible({ timeout: 40_000 })
  await journal.getByRole('button', { name: 'Gấp sổ' }).click()
  await expect(journal).toBeHidden()

  // Too wide at first: the hint says so, and zooming in makes it match.
  await page.getByLabel('Đi nhanh').selectOption({ label: 'Góc vẽ: Vịnh buổi sớm' })
  await page.getByRole('button', { name: 'Giơ máy ảnh lên' }).click({ timeout: 20_000 })
  const hint = page.getByTestId('sketch-hint')
  await expect(hint).toHaveText('Zoom vào gần hơn', { timeout: 20_000 })
  await page.getByLabel('Góc nhìn').fill('46')
  await expect(hint).toHaveText('Khớp rồi, bấm máy thôi!', { timeout: 20_000 })
  await page.getByRole('button', { name: 'Chụp' }).click()
  await expect(page.getByText('Trùng khớp với góc vẽ của ông!')).toBeAttached({ timeout: 60_000 })

  // The journal opens by itself, and the colours run into the drawing.
  await expect(journal.getByText('Mặt sau trang giấy')).toBeVisible({ timeout: 40_000 })
  await expect(journal.getByTestId('coloured')).toBeVisible()
  await journal.getByRole('button', { name: 'Địa danh' }).click()
  await expect(journal.getByRole('heading', { name: 'Đảo Hòn Tre' })).toBeVisible()

  await enter(page, 'Tiếp tục hành trình')
  await page.getByRole('button', { name: /Sổ tay/ }).click()
  await journal.getByRole('button', { name: 'Vịnh buổi sớm' }).click()
  await expect(journal.getByTestId('coloured')).toBeVisible({ timeout: 40_000 })
  await journal.getByRole('button', { name: 'Album' }).click()
  await journal.getByRole('button', { name: /Xem ảnh/ }).click()
  await expect(journal.getByRole('link', { name: 'Tải ảnh về' })).toHaveAttribute('download', /^vietroam-\d+\.jpg$/)
  expect(errors).toEqual([])
})
