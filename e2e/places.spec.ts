import { expect, test } from '@playwright/test'
import { enter, listen, PATIENCE, travel } from './game'

test.describe.configure({ timeout: 150_000 + PATIENCE * 4 })

/** Every place built from a plan: whoever knows grandfather can be found, and there is something to eat. */
const PLACES = [
  { id: 'ha-noi', guide: 'Cô Nhàn', order: 'Gọi một bát phở bò', dish: 'Phở bò' },
  { id: 'ha-giang', guide: 'Chú Sính', order: 'Gọi một bát thắng cố', dish: 'Thắng cố' },
  { id: 'sa-pa', guide: 'Cô Dợ', order: 'Gọi cơm lam, thịt nướng', dish: 'Cơm lam, thịt nướng' },
  { id: 'hue', guide: 'Mệ Hường', order: 'Gọi một tô bún bò', dish: 'Bún bò Huế' },
  { id: 'da-nang', guide: 'Bác Thạch', order: 'Gọi một tô mì Quảng', dish: 'Mì Quảng' },
  { id: 'hoi-an', guide: 'Cô Liễu', order: 'Gọi một tô cao lầu', dish: 'Cao lầu' },
  { id: 'tra-su', guide: 'Bác Ba Tràm', order: 'Gọi một tô bún cá', dish: 'Bún cá Châu Đốc' },
  { id: 'mui-ne', guide: 'Ông Năm Gió', order: 'Gọi một dĩa gỏi cá mai', dish: 'Gỏi cá mai' },
  { id: 'ban-gioc', guide: 'Ké Thàng', order: 'Mua hạt dẻ rang', dish: 'Hạt dẻ Trùng Khánh' },
  { id: 'pleiku', guide: 'Già Siu Bônh', order: 'Mua khoai lang nướng', dish: 'Khoai lang nướng' },
  { id: 'buon-ma-thuot', guide: 'Amí H’Linh', order: 'Gọi một ly cà phê phin', dish: 'Cà phê phin' },
  { id: 'da-lat', guide: 'Cô Mận', order: 'Gọi một dĩa bánh căn xíu mại', dish: 'Bánh căn xíu mại' },
  { id: 'ho-chi-minh', guide: 'Cô Sáu Vải', order: 'Gọi một dĩa cơm tấm', dish: 'Cơm tấm sườn bì chả' },
  { id: 'cai-rang', guide: 'Dì Tư Ghe', order: 'Gọi một dĩa bánh cống', dish: 'Bánh cống' },
  { id: 'phu-quoc', guide: 'Cô Bảy Ngân', order: 'Gọi một tô bún quậy', dish: 'Bún quậy' },
]
for (const { id, guide, order, dish } of PLACES) test(`meets someone and eats in ${id}`, async ({ page }, { project }) => {
  test.skip(project.name === 'mobile', 'the same on a phone')
  const errors: string[] = [], called = guide[0]!.toLowerCase() + guide.slice(1)
  page.on('pageerror', (error) => errors.push(error.message))
  await page.addInitScript((region) => localStorage.setItem('vietroam.region', region), id)
  await enter(page)
  await expect(page.getByRole('button', { name: called }).first()).toBeVisible()

  await travel(page, guide)
  await expect(page.getByRole('button', { name: `Nói chuyện với ${called}` })).toBeVisible({ timeout: PATIENCE })
  await page.keyboard.press('KeyE')
  await listen(page, guide)
  await expect(page.getByLabel('Đã tô màu 0/3 trang')).toBeVisible()

  await travel(page, order)
  await expect(page.getByRole('button', { name: order })).toBeVisible({ timeout: PATIENCE })
  await page.keyboard.press('KeyE')
  await page.getByRole('dialog', { name: dish }).getByRole('button', { name: 'Ngon quá' }).click()
  expect(errors).toEqual([])
})
