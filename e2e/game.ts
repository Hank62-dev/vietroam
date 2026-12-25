import { expect, type Page } from '@playwright/test'

/** Machines without a graphics card, such as those of CI, draw fewer pixels and no shadows. */
export const DEBUG_URL = process.env.CI || process.env.SOFTWARE ? '/?debug&dpr=0.35&quality=low' : '/?debug'

/** How long the first picture may take. Without a graphics card the shaders alone need most of a minute. */
export const PATIENCE = process.env.CI || process.env.SOFTWARE ? 120_000 : 40_000

/** The player's place as the debug panel shows it: x / height / z. */
export async function place(page: Page) {
  const text = await page.getByTestId('debug-panel').innerText()
  const [x, y, z] = text.match(/(-?[\d.]+) \/ (-?[\d.]+) \/ (-?[\d.]+)/)!.slice(1).map(Number)
  return { x: x!, y: y!, z: z! }
}

/** From the title screen to standing on the beach. */
export async function enter(page: Page, button = 'Bắt đầu hành trình') {
  await page.goto(DEBUG_URL)
  const start = page.getByRole('button', { name: button })
  await expect(start).toBeEnabled({ timeout: PATIENCE })
  await start.click()
  // Standing on the sand means physics has loaded.
  await expect.poll(async () => (await place(page)).y, { timeout: PATIENCE }).toBeGreaterThan(1.5)
}

export const travel = (page: Page, label: string) => page.getByLabel('Đi nhanh').selectOption({ label })
