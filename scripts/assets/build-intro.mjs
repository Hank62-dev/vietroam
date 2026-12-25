// Packs the four pictures of the opening, and how far away everything in them is.
//   node scripts/assets/build-intro.mjs <folder with the pictures of intro.py>
import { mkdir, stat } from 'node:fs/promises'
import sharp from 'sharp'

const FROM = process.argv[2], TO = 'src/widgets/intro/assets'
await mkdir(TO, { recursive: true })
for (const shot of ['loft', 'case', 'cover', 'pages']) {
  await sharp(`${FROM}/${shot}.png`).removeAlpha().webp({ quality: 84, effort: 6 }).toFile(`${TO}/${shot}.webp`)
  // Smooth steps between near and far, so that edges do not tear when the eye moves.
  await sharp(`${FROM}/${shot}-depth.png`).removeAlpha().greyscale().resize(640).median(5).blur(1.6).webp({ quality: 88, effort: 6 }).toFile(`${TO}/${shot}-depth.webp`)
  console.log(shot, ...(await Promise.all(['', '-depth'].map(async (kind) => `${Math.round((await stat(`${TO}/${shot}${kind}.webp`)).size / 1024)} KB`))))
}
