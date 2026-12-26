// The costumes of the traveller and of the locals: pictures first, then outfits.py and locals.py sew, then everything is packed.
//   node scripts/assets/build-outfits.mjs sheets <folder>
//   blender -b --factory-startup --python scripts/assets/outfits.py -- <raw people> <folder> [look]
//   blender -b --factory-startup --python scripts/assets/locals.py -- <raw people> <folder> [look]
//   node scripts/assets/build-outfits.mjs pack <folder>
import { readdirSync, readFileSync, statSync } from 'node:fs'
import { NodeIO } from '@gltf-transform/core'
import { ALL_EXTENSIONS, EXTTextureWebP } from '@gltf-transform/extensions'
import { meshopt, prune, weld } from '@gltf-transform/functions'
import { MeshoptEncoder } from 'meshoptimizer'
import sharp from 'sharp'

const [, , mode, FOLDER] = process.argv, RAW = 'assets-src/raw/rocketbox/people', TO = 'src/entities/character/assets', SIZE = 1024
/** Whose clothes a costume is cut from. The head always stays the same. */
const OUTFITS = { beach: ['Male_Adult_01', 17], highland: ['Male_Adult_10', 5], hue: ['Male_Adult_14', 5, [[-1, -1, 1024, 52]]], mekong: ['Male_Adult_09', 9, [[440, 530, 690, 710], [580, 780, 670, 880]]] }, HEAD = 'Male_Adult_10'
/** What people wear at home: whose clothes, whose head. */
const MAN = ['Male_Adult_09', 9, [[440, 530, 690, 710], [580, 780, 670, 880]]], WOMAN = ['Female_Adult_02', 9, []]
const LOCALS = { 'ba-ba': [...WOMAN, 'Female_Adult_03'], 'ba-ba-man': [...MAN, 'Male_Adult_09'], 'ao-dai': [...WOMAN, 'Female_Adult_03'], 'ao-dai-man': [...MAN, 'Male_Adult_09'], hmong: [...WOMAN, 'Female_Adult_03'], 'hmong-man': [...MAN, 'Male_Adult_09'], ede: [...WOMAN, 'Female_Adult_03'] }
const LOCAL_SIZE = 512

function readTga(file) {
  const data = readFileSync(file), width = data.readUInt16LE(12), height = data.readUInt16LE(14), step = data[16] / 8, fromTop = (data[17] & 32) !== 0, start = 18 + data[0], out = Buffer.alloc(width * height * 4)
  if (data[2] !== 2) throw new Error(`${file} is compressed`)
  for (let y = 0; y < height; y++) for (let x = 0, row = fromTop ? y : height - 1 - y; x < width; x++) {
    const i = start + (row * width + x) * step, o = (y * width + x) * 4
    out[o] = data[i + 2]; out[o + 1] = data[i + 1]; out[o + 2] = data[i]; out[o + 3] = step === 4 ? data[i + 3] : 255
  }
  return sharp(out, { raw: { width, height, channels: 4 } })
}
const part = (name, kind, map, side) => { const file = readdirSync(`${RAW}/${name}`).find((one) => one.endsWith(`_${kind}_${map}.tga`)); return readTga(`${RAW}/${name}/${file}`).resize(side, side).png().toBuffer() }
const linear = (v) => (v / 255) ** 2.2, smooth = (a, b, x) => { const t = Math.min(Math.max((x - a) / (b - a), 0), 1); return t * t * (3 - 2 * t) }

/** Skin after weeks on the road. The same rule as in figure.ts. */
async function tanned(png) {
  const { data, info } = await sharp(png).ensureAlpha().raw().toBuffer({ resolveWithObject: true })
  for (let i = 0; i < data.length; i += 4) {
    const [r, g, b] = [linear(data[i]), linear(data[i + 1]), linear(data[i + 2])], ratio = r / Math.max(g, 0.001), warm = g / Math.max(b, 0.001)
    const skin = smooth(1.15, 1.3, ratio) * (1 - smooth(2.4, 2.9, ratio)) * smooth(1.02, 1.12, warm) * smooth(0.02, 0.08, r) * 0.3
    for (const [k, to] of [[0, 0.7], [1, 0.62], [2, 0.55]]) data[i + k] = 255 * (linear(data[i + k]) * (1 - skin + skin * to)) ** (1 / 2.2)
  }
  return sharp(data, { raw: info }).png().toBuffer()
}

/** Arms and legs of another man in the colour of the head, without what is drawn on them. */
async function matched(png, target) {
  const [{ data, info }, calm] = await Promise.all([sharp(png).ensureAlpha().raw().toBuffer({ resolveWithObject: true }), sharp(png).removeAlpha().median(35).raw().toBuffer()]), share = new Float32Array(info.width * info.height), sums = [0, 0, 0]
  let count = 0
  for (let i = 0; i < share.length; i++) {
    const [r, g, b] = [linear(calm[i * 3]), linear(calm[i * 3 + 1]), linear(calm[i * 3 + 2])], ratio = r / Math.max(g, 0.001)
    share[i] = smooth(1.42, 1.6, ratio) * (1 - smooth(4, 5, ratio)) * smooth(0.2, 0.3, r) * smooth(1.05, 1.15, g / Math.max(b, 0.001))
    if (share[i] > 0.9) { sums[0] += r; sums[1] += g; sums[2] += b; count++ }
  }
  for (let i = 0; i < share.length; i++) for (let k = 0; k < 3; k++) {
    const own = linear(data[i * 4 + k]), quiet = linear(calm[i * 3 + k]), detail = Math.min(Math.max(own / Math.max(quiet, 0.001), 0.82), 1.15), wish = (quiet * detail * target[k]) / (sums[k] / Math.max(count, 1))
    data[i * 4 + k] = 255 * Math.min(own * (1 - share[i]) + wish * share[i], 1) ** (1 / 2.2)
  }
  return sharp(data, { raw: info }).png().toBuffer()
}

/** Only the folds and seams of the clothes: every colour and every print is gone. */
async function folds(png, median, prints = []) {
  const grey = await sharp(png).removeAlpha().median(median).greyscale().raw().toBuffer(), wide = await sharp(grey, { raw: { width: SIZE, height: SIZE, channels: 1 } }).blur(26).greyscale().raw().toBuffer(), out = Buffer.alloc(SIZE * SIZE * 3)
  for (let i = 0; i < grey.length; i++) {
    const x = i % SIZE, y = Math.floor(i / SIZE), thread = 1 + 0.035 * (((x + y) % 4 < 2 ? 1 : -1) * (x % 2 ? 1 : 0.4)), printed = prints.some(([x0, y0, x1, y1]) => x > x0 && x < x1 && y > y0 && y < y1), ratio = printed ? 1 : ((linear(grey[i]) + 0.012) / (linear(wide[i]) + 0.012)) ** 0.75
    out.fill(255 * Math.min(0.75 * Math.min(Math.max(ratio, 0.35), 1.3) * thread, 1) ** (1 / 2.2), i * 3, i * 3 + 3)
  }
  return sharp(out, { raw: { width: SIZE, height: SIZE, channels: 3 } }).png().toBuffer()
}

const T = 128, every = (n, draw) => Array.from({ length: n }, (_, i) => draw(i)).join('')
/** Sixteen patterns of cloth, 128 pixels each. White takes on the colour of the piece. */
const TILES = [
  '<rect width="128" height="128" fill="#fff"/>',
  `<rect width="128" height="128" fill="#e6e6e6"/>${every(32, (i) => `<path d="M${i * 4} 0V128M0 ${i * 4}H128" stroke="${i % 2 ? '#c9c9c9' : '#fff'}" stroke-width="1.6" opacity=".55"/>`)}`,
  `<rect width="128" height="128" fill="#efefef"/>${every(90, (i) => `<circle cx="${(i * 53) % 128}" cy="${(i * 91) % 128}" r="${3 + (i % 5)}" fill="none" stroke="#bdbdbd" stroke-width="1" opacity=".5"/>`)}`,
  // Khăn rằn
  `<rect width="128" height="128" fill="#f2efe8"/>${every(4, (i) => `<rect x="${i * 32}" width="16" height="128" fill="#1d1c1e" opacity=".62"/><rect y="${i * 32}" width="128" height="16" fill="#1d1c1e" opacity=".62"/>`)}`,
  // Light blue checks
  `<rect width="128" height="128" fill="#6f93bb"/>${every(4, (i) => `<rect x="${i * 32}" width="5" height="128" fill="#dbe7f2" opacity=".75"/><rect y="${i * 32}" width="128" height="5" fill="#dbe7f2" opacity=".75"/><rect x="${i * 32 + 16}" width="10" height="128" fill="#3e618c" opacity=".45"/><rect y="${i * 32 + 16}" width="128" height="10" fill="#3e618c" opacity=".45"/>`)}`,
  // Brocade band
  `<rect width="128" height="128" fill="#8a3a22"/><rect y="6" width="128" height="7" fill="#d9b06a"/><rect y="115" width="128" height="7" fill="#d9b06a"/><path d="M0 40 16 22 32 40 48 22 64 40 80 22 96 40 112 22 128 40" fill="none" stroke="#e9d9b0" stroke-width="6"/><path d="M0 104 16 88 32 104 48 88 64 104 80 88 96 104 112 88 128 104" fill="none" stroke="#5f7a45" stroke-width="7"/>${every(4, (i) => `<path d="M${i * 32 + 16} 48l13 16-13 16-13-16z" fill="#e2a04a"/><path d="M${i * 32 + 16} 56l6 8-6 8-6-8z" fill="#3f5a3a"/>`)}`,
  // Knitted wool
  `<rect width="128" height="128" fill="#d8d8d8"/>${every(8, (i) => every(16, (k) => `<path d="M${i * 16 + 1} ${k * 8}q7 1 7 8 0-7 7-8v4q-7 2-7 8 0-6-7-8z" fill="#fff" stroke="#a8a8a8" stroke-width=".7"/>`))}`,
  // Lotus and clouds, embroidered
  '<g fill="none" stroke="#d8b56a" stroke-width="3.4" stroke-linecap="round" stroke-linejoin="round"><path d="M64 22c-12 14-12 32 0 46 12-14 12-32 0-46zM60 68C44 64 36 50 38 34c12 4 20 14 22 34zM68 68c16-4 24-18 22-34-12 4-20 14-22 34zM56 70C40 74 26 66 20 52c14-2 28 4 36 18zM72 70c16 4 30-4 36-18-14-2-28 4-36 18zM44 76q20 10 40 0"/><path d="M18 96q8-12 18-4 6-10 16-2 10-4 12 6M62 108q8-10 18-3 8-10 18-1 8-2 12 6M24 108h30M72 118h34"/></g>',
  // Raw silk
  `<rect width="128" height="128" fill="#f0f0f0"/>${every(40, (i) => `<rect x="${(i * 37) % 128}" y="${(i * 71) % 128}" width="${14 + (i % 7) * 6}" height="1.6" fill="${i % 2 ? '#fff' : '#c6c6c6'}" opacity=".8"/>`)}`,
  // Woollen scarf of the mountains
  `<rect width="128" height="128" fill="#a5673c"/>${every(4, (i) => `<rect x="${i * 32}" width="9" height="128" fill="#e6d2a4" opacity=".7"/><rect x="${i * 32 + 14}" width="7" height="128" fill="#5e6b3c" opacity=".8"/>`)}${every(4, (i) => `<rect y="${i * 32 + 4}" width="128" height="6" fill="#7a2f20" opacity=".75"/><rect y="${i * 32 + 18}" width="128" height="3" fill="#ecd9ad" opacity=".7"/>`)}`,
  `<rect width="128" height="128" fill="#d9d9d9"/>${every(14, (i) => `<path d="M${i * 9 + 3} 0q${(i % 3) * 3 - 3} 64 0 128" stroke="#a9a9a9" stroke-width="2" fill="none"/>`)}`,
  // Cross-stitch on indigo
  `<rect width="128" height="128" fill="#232a48"/><rect y="5" width="128" height="9" fill="#b7352c"/><rect y="114" width="128" height="9" fill="#b7352c"/><rect y="17" width="128" height="4" fill="#e5c35a"/><rect y="107" width="128" height="4" fill="#e5c35a"/>${every(4, (i) => `<g transform="translate(${i * 32 + 16} 64)"><path d="M0-34 14-20 0-6-14-20zM0 6 14 20 0 34-14 20z" fill="#d5503a"/><path d="M0-27 7-20 0-13-7-20zM0 13 7 20 0 27-7 20z" fill="#f1ead8"/><path d="M-16-9 -7 0-16 9M16-9 7 0 16 9" fill="none" stroke="#4f8f86" stroke-width="5"/><rect x="-3.5" y="-3.5" width="7" height="7" fill="#e5c35a"/></g>`)}`,
  // Kteh, the woven border of the Ê Đê
  `<rect width="128" height="128" fill="#17161a"/><rect y="8" width="128" height="16" fill="#a92b25"/><rect y="104" width="128" height="16" fill="#a92b25"/><rect y="27" width="128" height="3" fill="#e2b84c"/><rect y="98" width="128" height="3" fill="#e2b84c"/><rect y="40" width="128" height="48" fill="#a92b25"/>${every(8, (i) => `<path d="M${i * 16} 64 ${i * 16 + 8} 46 ${i * 16 + 16} 64 ${i * 16 + 8} 82z" fill="#17161a"/><path d="M${i * 16 + 4} 64 ${i * 16 + 8} 55 ${i * 16 + 12} 64 ${i * 16 + 8} 73z" fill="${i % 2 ? '#e2b84c' : '#efe8d8'}"/>`)}${every(16, (i) => `<rect x="${i * 8 + 2}" y="34" width="3" height="3" fill="#efe8d8"/><rect x="${i * 8 + 2}" y="91" width="3" height="3" fill="#efe8d8"/>`)}`,
  // Lines that wax kept free of the dye. The white takes on the indigo of the piece.
  `<rect width="128" height="128" fill="#fff"/>`,
]

/** The colour of a face, for hands that belong to somebody else. */
async function toneOf(png) {
  const { data } = await sharp(png).removeAlpha().raw().toBuffer({ resolveWithObject: true }), sum = [0, 0, 0]
  let count = 0
  for (let i = 0; i < data.length; i += 3) {
    const [r, g, b] = [linear(data[i]), linear(data[i + 1]), linear(data[i + 2])], ratio = r / Math.max(g, 0.001)
    if (ratio > 1.3 && ratio < 2.6 && g / Math.max(b, 0.001) > 1.05 && r > 0.2) { sum[0] += r; sum[1] += g; sum[2] += b; count++ }
  }
  return sum.map((v) => v / Math.max(count, 1))
}

const atlas = () => sharp(Buffer.from(`<svg xmlns="http://www.w3.org/2000/svg" width="512" height="512">${TILES.map((tile, i) => `<svg x="${(i % 4) * T}" y="${Math.floor(i / 4) * T}" width="${T}" height="${T}" viewBox="0 0 128 128">${tile}</svg>`).join('')}</svg>`)).png().toBuffer()

if (mode === 'sheets') {
  const wanted = process.argv.slice(4), blank = (side, background) => sharp({ create: { width: side, height: side, channels: 4, background } }).png().toBuffer(), cloth = await atlas()
  for (const [name, [body, median, prints, wearer = HEAD]] of Object.entries({ ...OUTFITS, ...LOCALS })) {
    if (wanted.length && !wanted.includes(name)) continue
    const traveller = name in OUTFITS, hairy = readdirSync(`${RAW}/${wearer}`).some((file) => file.includes('_opacity_')), plain = '#8080ff'
    const [head, hair, headRelief, hairRelief, photo, relief] = await Promise.all([
      part(wearer, 'head', 'color', SIZE).then((png) => (traveller ? tanned(png) : png)), hairy ? part(wearer, 'opacity', 'color', SIZE / 2) : blank(SIZE / 2, { r: 0, g: 0, b: 0, alpha: 0 }),
      part(wearer, 'head', 'normal', SIZE), blank(SIZE / 2, plain), part(body, 'body', 'color', SIZE), part(body, 'body', 'normal', SIZE)])
    const hands = traveller ? await tanned(body === HEAD ? photo : await matched(photo, [0.62, 0.315, 0.145])) : body === wearer ? photo : await matched(photo, await toneOf(head))
    const lay = (pieces) => pieces.map(([input, left, top]) => ({ input, left, top })), sheet = { width: SIZE * 3.5, height: SIZE }
    await Promise.all([
      sharp({ create: { ...sheet, channels: 4, background: { r: 60, g: 45, b: 38, alpha: 0 } } }).composite(lay([[hands, 0, 0], [head, SIZE, 0], [await folds(photo, median, prints), SIZE * 2, 0], [hair, SIZE * 3, 0], [cloth, SIZE * 3, SIZE / 2]])).png().toFile(`${FOLDER}/${name}-colour.png`),
      sharp({ create: { ...sheet, channels: 3, background: plain } }).composite(lay([[relief, 0, 0], [headRelief, SIZE, 0], [relief, SIZE * 2, 0], [hairRelief, SIZE * 3, 0]])).png().toFile(`${FOLDER}/${name}-relief.png`),
    ])
    console.log('sheet', name)
  }
} else {
  await MeshoptEncoder.ready
  const io = new NodeIO().registerExtensions(ALL_EXTENSIONS).registerDependencies({ 'meshopt.encoder': MeshoptEncoder })
  await Promise.all(Object.keys({ ...OUTFITS, ...LOCALS }).filter((name) => process.argv.length < 5 || process.argv.includes(name)).map(async (name) => {
    const traveller = name in OUTFITS, high = traveller ? SIZE : LOCAL_SIZE
    const document = await io.read(`${FOLDER}/${name}.glb`), to = `${TO}/${traveller ? 'traveller' : 'local'}-${name}.glb`, picture = async (kind, options) => document.createTexture(kind).setImage(await sharp(`${FOLDER}/${name}-${kind}.png`).resize(high * 3.5, high).webp(options).toBuffer()).setMimeType('image/webp')
    document.createExtension(EXTTextureWebP).setRequired(true)
    const material = document.createMaterial('person').setRoughnessFactor(0.8).setMetallicFactor(0).setAlphaMode('MASK').setAlphaCutoff(0.4).setBaseColorTexture(await picture('colour', { quality: 82, alphaQuality: 80 })).setNormalTexture(await picture('relief', { quality: 78 }))
    for (const mesh of document.getRoot().listMeshes()) for (const one of mesh.listPrimitives()) one.setMaterial(material)
    await document.transform(weld(), prune({ keepAttributes: true }), meshopt({ encoder: MeshoptEncoder, level: 'medium' }))
    await io.write(to, document)
    console.log(to, (statSync(to).size / 1024).toFixed(0), 'KB')
  }))
}
