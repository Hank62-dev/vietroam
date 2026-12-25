import { readFileSync } from 'node:fs'
import { expect, test } from '@playwright/test'
import { DEBUG_URL, enter, travel } from './game'

test.describe.configure({ timeout: 150_000 })

test('remembers the settings, and plays with the new keys', async ({ page }, { project }) => {
  test.skip(project.name === 'mobile', 'needs a keyboard')
  await page.goto(DEBUG_URL)
  await page.getByRole('button', { name: 'Cài đặt' }).click({ timeout: 40_000 })
  const panel = page.getByRole('dialog', { name: 'Cài đặt' })
  await panel.getByText('Rất lớn').click()
  await panel.getByRole('slider', { name: 'Nhạc nền' }).fill('0')
  await panel.getByRole('button', { name: /Đổi phím cho “Nói chuyện/ }).click()
  await page.keyboard.press('KeyF')
  await expect(panel.getByRole('button', { name: /Đổi phím cho “Nói chuyện.*đang là F/ })).toBeVisible()

  await page.reload()
  await enter(page)
  expect(await page.evaluate(() => document.documentElement.style.fontSize)).toBe('130%')
  await travel(page, 'Cuốn sổ')
  await expect(page.getByRole('button', { name: 'Mở cuốn sổ cũ' })).toContainText('F', { timeout: 20_000 })
  await page.keyboard.press('KeyF')
  await expect(page.getByRole('dialog', { name: 'Sổ Tay Di Sản' })).toBeVisible()
})

test('takes the journey along in a file', async ({ page }, { project }) => {
  test.skip(project.name === 'mobile', 'the same on a phone')
  await page.goto(DEBUG_URL)
  const settings = page.getByRole('button', { name: 'Cài đặt' }), panel = page.getByRole('dialog', { name: 'Cài đặt' })
  await settings.click({ timeout: 40_000 })
  const [download] = await Promise.all([page.waitForEvent('download'), panel.getByRole('button', { name: 'Tải tệp lưu' }).click()])
  expect(download.suggestedFilename()).toMatch(/^vietroam-.*\.json$/)
  const backup = JSON.parse(readFileSync(await download.path(), 'utf8'))
  expect(backup).toMatchObject({ app: 'vietroam', save: { hasJournal: false } })

  const file = (text: string) => ({ name: 'save.json', mimeType: 'application/json', buffer: Buffer.from(text) })
  await panel.getByLabel('Mở tệp lưu').setInputFiles(file('{"something":"else"}'))
  await expect(panel.getByRole('alert')).toBeVisible()
  await panel.getByLabel('Mở tệp lưu').setInputFiles(file(JSON.stringify({ ...backup, save: { ...backup.save, hasJournal: true, stampIds: ['nha-trang'] } })))
  await expect(panel).toBeHidden()
  await expect(page.getByRole('button', { name: 'Tiếp tục hành trình' })).toBeVisible()
  await page.getByRole('button', { name: 'Bản đồ' }).click()
  await expect(page.getByTestId('stamp-nha-trang')).toBeVisible()
})

test('speaks English, and Vietnamese again', async ({ page }) => {
  await page.goto(DEBUG_URL)
  await page.getByRole('button', { name: 'English' }).click()
  await page.getByRole('button', { name: 'Start the journey' }).click({ timeout: 40_000 })
  await expect(page.getByText('There is an old book on a wooden crate')).toBeVisible({ timeout: 30_000 })
  await expect(page.locator('html')).toHaveAttribute('lang', 'en')
  await page.getByRole('button', { name: 'Pause' }).click()
  await page.getByRole('button', { name: 'Title screen' }).click()
  await page.getByRole('button', { name: 'Tiếng Việt' }).click()
  await expect(page.getByRole('button', { name: 'Tiếp tục hành trình' })).toBeVisible({ timeout: 40_000 })
})
