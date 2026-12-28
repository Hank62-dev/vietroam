import { expect, test } from '@playwright/test'
import { DEBUG_URL, listen, PATIENCE } from './game'

test.describe.configure({ timeout: 120_000 + PATIENCE * 4 })

/** Everywhere else has had its parcel, so the one from Pleiku brings the last line of the letter. */
const OTHERS = ['nha-trang', 'buon-ma-thuot', 'hoi-an', 'da-nang', 'hue', 'ha-noi', 'ha-long', 'trang-an', 'sa-pa', 'ha-giang', 'ho-chi-minh', 'cai-rang', 'phu-quoc', 'da-lat']

test('a parcel from the last place brings the end of the letter, and the answer is kept', async ({ page }) => {
  const errors: string[] = []
  page.on('pageerror', (error) => errors.push(error.message))
  await page.addInitScript(() => localStorage.setItem('vietroam.region', 'hoi-an'))
  await page.goto(DEBUG_URL)
  await page.getByRole('button', { name: 'Cài đặt' }).click({ timeout: PATIENCE })
  const panel = page.getByRole('dialog'), save = { version: 3, hasJournal: true, stampIds: [...OTHERS, 'pleiku'], deliveredIds: OTHERS, metNpcIds: ['co-lieu'], hour: 16, place: { destinationId: 'hoi-an', position: [-3.4, 1.75, -26.9], yaw: 0 } }
  await panel.getByRole('tab', { name: 'Tệp lưu' }).click()
  await panel.getByLabel('Mở tệp lưu').setInputFiles({ name: 'save.json', mimeType: 'application/json', buffer: Buffer.from(JSON.stringify({ app: 'vietroam', save })) })
  await expect(panel).toBeHidden()

  await page.getByRole('button', { name: 'Bản đồ' }).click()
  const map = page.getByRole('dialog', { name: 'Bản đồ Việt Nam' })
  await map.getByRole('listitem').getByRole('button', { name: 'Hội An' }).click()
  await expect(map.getByText('Có người ở đây đang đợi: Gói chè Biển Hồ, từ Pleiku')).toBeVisible()
  await page.keyboard.press('Escape')

  await page.getByRole('button', { name: 'Tiếp tục hành trình' }).click({ timeout: PATIENCE })
  await expect(page.getByRole('button', { name: /Trao quà cho cô Liễu/ })).toBeVisible({ timeout: PATIENCE })
  await page.keyboard.press('KeyE')
  await expect(page.getByText('Chè Biển Hồ, gởi cho cô hả?')).toBeVisible({ timeout: PATIENCE })
  await listen(page, 'Cô Liễu')
  const journal = page.getByRole('dialog', { name: 'Sổ Tay Di Sản' })
  await expect(journal.getByText('Giờ tới lượt con tả. Biển bữa nay xanh làm sao, con?')).toBeInViewport()
  await expect(journal.getByRole('button', { name: /Mỗi bữa một khác/ })).toBeInViewport()
  await page.keyboard.press('KeyB')
  await expect(journal.getByText('An viết tiếp, bằng mực xanh')).toBeVisible()
  await expect(journal.getByText('Xanh tới mức con phải níu người đứng bên mà hỏi, y như ông.')).toBeVisible()
  await journal.getByRole('button', { name: 'Gấp sổ' }).click()
  await expect(page.getByRole('button', { name: /Trao quà cho cô Liễu/ })).toBeHidden()
  expect(errors).toEqual([])
})
