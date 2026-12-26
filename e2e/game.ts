import { expect, type Page } from '@playwright/test'

/** Machines without a graphics card, such as those of CI, draw fewer pixels, no shadows, and only the first pictures and photos: one of the beach takes them ten seconds. */
export const DEBUG_URL = process.env.CI || process.env.SOFTWARE ? '/?debug&dpr=0.35&quality=low&rest=600' : '/?debug'

/** How long the first picture may take. Without a graphics card the shaders alone need most of a minute. */
export const PATIENCE = process.env.CI || process.env.SOFTWARE ? 120_000 : 40_000

/** The player's place as the debug panel shows it: x / height / z. */
export async function place(page: Page) {
  const text = await page.getByTestId('debug-panel').innerText()
  const [x, y, z] = text.match(/(-?[\d.]+) \/ (-?[\d.]+) \/ (-?[\d.]+)/)!.slice(1).map(Number)
  return { x: x!, y: y!, z: z! }
}

/** From the title screen to standing on the beach. */
export async function enter(page: Page, button = 'Bắt đầu hành trình', more = '') {
  await page.goto(DEBUG_URL + more)
  const start = page.getByRole('button', { name: button })
  await expect(start).toBeEnabled({ timeout: PATIENCE })
  await start.click()
  // Standing on the ground means physics has loaded. The lowest place to start from is Hà Nội, at 1.3 m.
  await expect.poll(async () => (await place(page)).y, { timeout: PATIENCE }).toBeGreaterThan(1)
}

/** Listens to someone to the end, and always picks the first answer. Some twenty keys, and a crowded place may need seconds for each picture. */
export async function listen(page: Page, name: string) {
  const box = page.getByRole('region', { name: `Trò chuyện với ${name}` })
  await expect(box).toBeVisible({ timeout: PATIENCE })
  await expect(async () => {
    if (await box.isVisible()) await page.keyboard.press('Enter')
    await expect(box).toBeHidden({ timeout: 150 })
  }).toPass({ timeout: PATIENCE * 2, intervals: [50] })
}

export const travel = (page: Page, label: string) => page.getByLabel('Đi nhanh').selectOption({ label })
