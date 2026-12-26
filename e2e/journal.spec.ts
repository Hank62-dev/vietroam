import { expect, test } from '@playwright/test'
import { enter, PATIENCE } from './game'

test.describe.configure({ timeout: 150_000 + PATIENCE * 3 })

test('opens the journal, matches a drawing, sees it in colour, and keeps it after a reload', async ({ page }, { project }) => {
  const errors: string[] = []
  page.on('pageerror', (error) => errors.push(error.message))
  const touch = project.name === 'mobile'
  await enter(page, undefined, '&helped')

  // Brought along from grandfather's loft
  if (touch) await page.getByRole('button', { name: /Sổ tay/ }).tap()
  else await page.keyboard.press('Tab')
  const journal = page.getByRole('dialog', { name: 'Sổ Tay Di Sản' })
  await expect(journal.getByTestId('pencil')).toBeVisible({ timeout: PATIENCE })
  await journal.getByRole('button', { name: 'Gấp sổ' }).click()
  await expect(journal).toBeHidden()

  // Too wide at first: the hint says so, and zooming in makes it match.
  await page.getByLabel('Đi nhanh').selectOption({ label: 'Góc vẽ: Vịnh buổi sớm' })
  await page.getByRole('button', { name: 'Giơ máy ảnh lên' }).click({ timeout: PATIENCE })
  const hint = page.getByTestId('sketch-hint')
  await expect(hint).toHaveText('Zoom vào gần hơn', { timeout: PATIENCE })
  await page.getByLabel('Góc nhìn').fill('46')
  await expect(hint).toHaveText('Khớp rồi, bấm máy thôi!', { timeout: PATIENCE })
  await page.getByRole('button', { name: 'Chụp' }).click()
  await expect(page.getByText('Trùng khớp với nét vẽ của ông! Hai mùa thời gian vừa chạm nhau.')).toBeAttached({ timeout: PATIENCE })

  // The journal opens by itself, and the colours run into the drawing.
  await expect(journal.getByText('Mặt sau trang giấy')).toBeVisible({ timeout: PATIENCE })
  await expect(journal.getByTestId('coloured')).toBeVisible()
  await journal.getByRole('button', { name: 'Địa danh' }).click()
  await expect(journal.getByRole('heading', { name: 'Đảo Hòn Tre' })).toBeVisible()

  await enter(page, 'Tiếp tục hành trình')
  await page.getByRole('button', { name: /Sổ tay/ }).click()
  await journal.getByRole('button', { name: 'Vịnh buổi sớm' }).click()
  await expect(journal.getByTestId('coloured')).toBeVisible({ timeout: PATIENCE })
  await journal.getByRole('button', { name: 'Album' }).click()
  await journal.getByRole('button', { name: /Xem ảnh/ }).click()
  await expect(journal.getByRole('link', { name: 'Tải ảnh về' })).toHaveAttribute('download', /^vietroam-\d+\.jpg$/)
  expect(errors).toEqual([])
})
