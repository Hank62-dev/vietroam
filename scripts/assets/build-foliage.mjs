// Lays the cards of foliage.py on one sheet: colours without holes in one picture, the holes in another, so that no dark rims appear.
// Usage: node scripts/assets/build-foliage.mjs <folder with the output of foliage.py>
import { statSync } from 'node:fs'
import sharp from 'sharp'

const FROM = process.argv[2], TO = 'src/shared/nature/assets/foliage', WIDTH = 2048, HEIGHT = 2048
const CARDS = { broad: [0, 0], bougainvillea: [512, 0], hedge: [1024, 0], frangipani: [1536, 0], palm: [0, 512], grass: [0, 1024], creeper: [1024, 1024], pine: [0, 1536], cherry: [512, 1536], hydrangea: [1024, 1536], hyacinth: [1536, 1536] }

const colours = [], holes = []
for (const [name, [left, top]] of Object.entries(CARDS)) {
  const { data, info: { width, height } } = await sharp(`${FROM}/${name}.png`).ensureAlpha().raw().toBuffer({ resolveWithObject: true })
  // What is seen spreads into the gaps: blurred copies, weighed by how much is there, from fine to coarse.
  const seen = Buffer.alloc(width * height * 4)
  for (let i = 0; i < data.length; i += 4) { const a = data[i + 3] / 255; seen[i] = data[i] * a; seen[i + 1] = data[i + 1] * a; seen[i + 2] = data[i + 2] * a; seen[i + 3] = data[i + 3] }
  const out = Buffer.alloc(width * height * 3), left_ = new Float32Array(width * height).fill(1)
  const lay = (layer) => { for (let i = 0; i < left_.length; i++) { const a = layer[i * 4 + 3] / 255; if (a < 0.02 || left_[i] <= 0) continue; const share = Math.min(a * 3, 1) * left_[i]; for (let k = 0; k < 3; k++) out[i * 3 + k] += Math.min(layer[i * 4 + k] / a, 255) * share; left_[i] -= share } }
  for (let i = 0; i < left_.length; i++) { const a = data[i * 4 + 3] / 255; for (let k = 0; k < 3; k++) out[i * 3 + k] = data[i * 4 + k] * a; left_[i] = 1 - a }
  // Each colour channel on its own: sharp would otherwise multiply by the alpha again.
  for (const sigma of [2, 6, 20, 70]) {
    const planes = await Promise.all([0, 1, 2, 3].map((k) => { const plane = Buffer.alloc(width * height); for (let i = 0; i < plane.length; i++) plane[i] = seen[i * 4 + k]; return sharp(plane, { raw: { width, height, channels: 1 } }).blur(sigma).toColourspace('b-w').raw().toBuffer() }))
    const layer = Buffer.alloc(seen.length)
    for (let i = 0; i < left_.length; i++) for (let k = 0; k < 4; k++) layer[i * 4 + k] = planes[k][i]
    lay(layer)
  }
  const mask = Buffer.alloc(width * height * 3)
  for (let i = 0; i < left_.length; i++) mask[i * 3] = mask[i * 3 + 1] = mask[i * 3 + 2] = data[i * 4 + 3]
  colours.push({ input: out, raw: { width, height, channels: 3 }, left, top }); holes.push({ input: mask, raw: { width, height, channels: 3 }, left, top })
}
const sheet = (background) => sharp({ create: { width: WIDTH, height: HEIGHT, channels: 3, background } })
await sheet('#26401a').composite(colours).webp({ quality: 82 }).toFile(`${TO}.webp`)
await sheet('#000000').composite(holes).webp({ quality: 70 }).toFile(`${TO}-holes.webp`)
for (const file of [`${TO}.webp`, `${TO}-holes.webp`]) console.log(file, (statSync(file).size / 1024).toFixed(0), 'KB')
