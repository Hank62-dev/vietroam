// Pictures of the costumes for the wardrobe, taken of the same models the game uses.
//   pnpm dev, then: node scripts/assets/portraits.mjs [folder for a second look from behind]
import { statSync } from 'node:fs'
import { chromium } from '@playwright/test'
import sharp from 'sharp'

const browser = await chromium.launch({ channel: 'chrome', args: ['--enable-gpu', '--use-angle=d3d11'] }), page = await browser.newPage()
page.on('pageerror', (error) => console.log('ERROR', error.message))
await page.goto('http://localhost:5173/')
await page.getByRole('button').first().waitFor()
const pictures = await page.evaluate(async (behind) => {
  const { OUTFITS, loadPerson } = await import('/src/entities/character/index.ts'), { createFigure } = await import('/src/entities/character/figure.ts')
  const three = performance.getEntriesByType('resource').map(({ name }) => name).find((name) => name.includes('/deps/three.js')) ?? '/node_modules/.vite/deps/three.js', T = await import(three)
  const renderer = new T.WebGLRenderer({ alpha: true, antialias: true, preserveDrawingBuffer: true }), out = {}
  renderer.setSize(560, 1080); renderer.toneMapping = T.ACESFilmicToneMapping; renderer.toneMappingExposure = 1.15; renderer.shadowMap.enabled = true
  for (const { id, look } of OUTFITS) {
    const scene = new T.Scene(), camera = new T.PerspectiveCamera(15.6, 560 / 1080, 0.1, 30), [body, moves, gear] = await loadPerson(look), figure = createFigure(body, moves, look, gear, 0)
    scene.add(new T.HemisphereLight('#dfeaf5', '#a08a70', 2.1))
    for (const [color, power, ...at] of [['#fff1dc', 3.4, 2.2, 3.4, -3], ['#cfe0ff', 1.6, -3, 2, 2.4]]) {
      const sun = new T.DirectionalLight(color, power); sun.position.set(...at); sun.castShadow = power > 3; sun.shadow.mapSize.set(2048, 2048); sun.shadow.bias = -0.0006; sun.shadow.normalBias = 0.012
      Object.assign(sun.shadow.camera, { left: -1.4, right: 1.4, top: 2.2, bottom: -1.2 }); scene.add(sun)
    }
    scene.add(figure.root); for (let i = 0; i < 30; i++) figure.update(1 / 30, { speed: 0, grounded: true }, 2)
    figure.root.position.y = -0.98; figure.root.rotation.y = behind ? -2.7 : 0.42
    camera.position.set(0, 0.12, -7.2); camera.lookAt(0, 0, 0); renderer.render(scene, camera)
    out[id] = renderer.domElement.toDataURL()
  }
  return out
}, !!process.argv[2])
for (const [id, data] of Object.entries(pictures)) {
  const to = process.argv[2] ? `${process.argv[2]}/${id}.png` : `src/widgets/bag/assets/${id}.webp`, picture = sharp(Buffer.from(data.split(',')[1], 'base64')).resize(300)
  await (process.argv[2] ? picture : picture.webp({ quality: 84 })).toFile(to)
  console.log(to, (statSync(to).size / 1024).toFixed(0), 'KB')
}
await browser.close()
