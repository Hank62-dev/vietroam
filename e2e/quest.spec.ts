import { expect, test, type Page } from '@playwright/test'
import { enter, travel } from './game'

test.describe.configure({ timeout: 300_000 })

const press = async (page: Page, prompt: string) => {
  await expect(page.getByRole('button', { name: prompt })).toBeVisible({ timeout: 20_000 })
  await page.keyboard.press('KeyE')
}

/** Listens to the end, and always picks the first answer. */
async function talk(page: Page, name: string) {
  const box = page.getByRole('region', { name: `Trò chuyện với ${name}` })
  await expect(box).toBeVisible({ timeout: 10_000 })
  for (let i = 0; i < 30 && (await box.isVisible()); i++) await page.keyboard.press('Enter')
  await expect(box).toBeHidden()
}

/** Sits on a bench until the hour changes to `name`. */
async function rest(page: Page, name: string, clock: RegExp) {
  await travel(page, 'Ghế đá')
  await press(page, 'Ngồi nghỉ')
  await page.getByRole('dialog', { name: 'Ngồi nghỉ' }).getByRole('button', { name }).click()
  await expect(page.getByText(clock)).toBeVisible({ timeout: 60_000 })
}

/** Follows the hints until the picture matches the drawing, then takes it. */
async function draw(page: Page, title: string, fov: number) {
  await travel(page, `Góc vẽ: ${title}`)
  await press(page, 'Giơ máy ảnh lên')
  const hint = page.getByTestId('sketch-hint'), { width, height } = page.viewportSize()!
  await expect(hint).toBeVisible({ timeout: 20_000 })
  await page.getByLabel('Góc nhìn').fill(String(fov))
  await page.mouse.move(width / 2, height / 2)
  await expect(async () => {
    if ((await hint.innerText()) === 'Ngước máy lên') {
      await page.mouse.down()
      await page.mouse.move(width / 2, height / 2 - 40)
      await page.mouse.up()
      await page.mouse.move(width / 2, height / 2)
    }
    await expect(hint).toHaveText('Khớp rồi, bấm máy thôi!', { timeout: 1500 })
  }).toPass({ timeout: 40_000 })
  await page.getByRole('button', { name: 'Chụp' }).click()
  const journal = page.getByRole('dialog', { name: 'Sổ Tay Di Sản' })
  await expect(journal.getByRole('heading', { name: title })).toBeVisible({ timeout: 90_000 })
  await journal.getByRole('button', { name: 'Gấp sổ' }).click()
}

test('plays the whole story of Nha Trang, up to the golden stamp', async ({ page }, { project }) => {
  test.skip(project.name === 'mobile', 'the same on a phone')
  const errors: string[] = []
  page.on('pageerror', (error) => errors.push(error.message))
  await enter(page)
  const journal = page.getByRole('dialog', { name: 'Sổ Tay Di Sản' })

  await travel(page, 'Cuốn sổ')
  await press(page, 'Mở cuốn sổ cũ')
  await journal.getByRole('button', { name: 'Gấp sổ' }).click()
  await expect(page.getByText('Hỏi bác ngư dân')).toBeVisible()
  await travel(page, 'Bác Tư')
  await press(page, 'Nói chuyện với bác Tư')
  await talk(page, 'Bác Tư')
  await expect(page.getByText('Đã tô màu 0/3 trang')).toBeVisible()

  await draw(page, 'Vịnh buổi sớm', 46)
  await rest(page, 'Buổi sáng', /Buổi sáng, 09:/)
  await draw(page, 'Tháp trên đồi', 50)

  // The stall of the night market is still closed. Nem nướng is there all day.
  await travel(page, 'Gọi một dĩa bánh căn')
  await press(page, 'Gọi một dĩa bánh căn')
  await expect(page.getByText('Quầy này mở từ 17 giờ')).toBeAttached()
  await travel(page, 'Gọi một phần nem nướng')
  await press(page, 'Gọi một phần nem nướng')
  await page.getByRole('dialog', { name: 'Nem nướng Ninh Hòa' }).getByRole('button', { name: 'Ngon quá' }).click()

  await rest(page, 'Chiều xuống', /, 16:/)
  await draw(page, 'Thành phố nhìn từ đảo', 46)
  await expect(page.getByText('Quay lại bãi biển gặp bác Tư')).toBeVisible()
  await travel(page, 'Bác Tư')
  await press(page, 'Nói chuyện với bác Tư')
  await talk(page, 'Bác Tư')

  // The journal opens on the map, and the seal comes down on Nha Trang.
  await expect(journal.getByRole('group', { name: /Hoàng Sa.*Trường Sa/ })).toBeVisible({ timeout: 20_000 })
  await expect(journal.getByTestId('stamp-nha-trang')).toBeVisible()
  await journal.getByRole('button', { name: 'Món ngon' }).click()
  await expect(journal.getByRole('heading', { name: 'Nem nướng Ninh Hòa' })).toBeVisible()
  await journal.getByRole('button', { name: 'Gấp sổ' }).click()
  await expect(page.getByText('Đã nhận con dấu Nha Trang')).toBeVisible()

  // It is still there tomorrow, also on the map of the title screen.
  await page.reload()
  await page.getByRole('button', { name: 'Bản đồ' }).click({ timeout: 40_000 })
  await expect(page.getByTestId('stamp-nha-trang')).toBeVisible()
  expect(errors).toEqual([])
})
