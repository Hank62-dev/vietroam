/* global window, document, createImageBitmap */
// Draws the pictures of the loading screen: one page of the journal per destination, wide, as a pencil drawing and in colour.
//   pnpm dev            (in another window)
//   node scripts/draw-covers.mjs [destination …]            or, to try another page: destination=sketch
import { mkdirSync, writeFileSync } from 'node:fs'
import { chromium } from '@playwright/test'

/** The sketch of each place that looks best across a whole screen, and whose pencil and colours show the same things. */
const PAGE = {
  'nha-trang': 'vinh-buoi-som', 'ha-long': 'vinh-tu-tren-cao', 'trang-an': 'dam-nuoc-som', 'ha-noi': 'thap-giua-ho', 'ha-giang': 'duong-lung-nui', 'sa-pa': 'nha-tho-tren-doc', hue: 'cong-sau-mua', 'da-nang': 'nui-dung-gan-bien',
  'ban-gioc': 'nuoc-xuong-ba-bac', 'mui-ne': 'cat-khong-nho-dau-chan', 'tra-su': 'xuong-vao-tham-beo', 'hoi-an': 'pho-den-dau', pleiku: 'nha-rong-va-nui-vang', 'buon-ma-thuot': 'thac-khoi', 'da-lat': 'san-ga-vang', 'ho-chi-minh': 'mai-nha-rong', 'cai-rang': 'cho-tren-ngon-sao', 'phu-quoc': 'mat-troi-lan-xuong-bien',
}
const WIDTH = 1440, HEIGHT = 810, OUT = new URL('../public/covers/', import.meta.url), wanted = process.argv.slice(2).filter((id) => !id.includes('=')), pick = Object.fromEntries(process.argv.slice(2).filter((id) => id.includes('=')).map((id) => id.split('=')))

mkdirSync(OUT, { recursive: true })
const browser = await chromium.launch({ channel: 'chrome', args: ['--enable-gpu', '--use-angle=d3d11'] })
for (const id of [...wanted, ...Object.keys(pick)].length ? [...wanted, ...Object.keys(pick)] : Object.keys(PAGE)) {
  const page = await browser.newPage({ viewport: { width: 1000, height: 600 } }), sketch = pick[id] ?? PAGE[id]
  await page.addInitScript((region) => localStorage.setItem('vietroam.region', region), id)
  // The studio of the game does the drawing. It only gets a wider sheet of paper.
  await page.route('**/draw-sketches/SketchStudio.tsx*', async (route) => {
    const response = await route.fetch(), code = await response.text()
    await route.fulfill({ response, body: code.replace(/WIDTH = 900, HEIGHT = WIDTH \/ PICTURE_ASPECT/, `WIDTH = ${WIDTH}, HEIGHT = ${HEIGHT}`).replace('PerspectiveCamera(shot.fov, PICTURE_ASPECT', 'PerspectiveCamera(shot.fov, WIDTH / HEIGHT').replace(/toJpeg\((\w+), 0?\.9\)/, "new Promise((done) => $1.toBlob(done, 'image/png'))").replace('alive.current) useSketchArt', 'alive.current && ((window.covers ??= {})[`${sketch.id} ${style.key}`] = blob)) useSketchArt') })
  })
  await page.goto('http://localhost:5173/?debug&quality=high')
  await page.waitForFunction(() => Object.keys(window.covers ?? {}).length >= 6, null, { timeout: 90_000 })
  for (const style of ['pencil', 'colour']) {
    const data = await page.evaluate(async ([style, sketch]) => {
      const blob = window.covers[`${sketch} ${style}`], picture = await createImageBitmap(blob), canvas = Object.assign(document.createElement('canvas'), { width: picture.width, height: picture.height })
      canvas.getContext('2d').drawImage(picture, 0, 0)
      return canvas.toDataURL('image/webp', style === 'pencil' ? 0.6 : 0.72)
    }, [style, sketch])
    const bytes = Buffer.from(data.split(',')[1], 'base64')
    writeFileSync(new URL(`${id}-${style}.webp`, OUT), bytes)
    console.log(id, style, `${Math.round(bytes.length / 1024)} KB`)
  }
  await page.close()
}
await browser.close()
