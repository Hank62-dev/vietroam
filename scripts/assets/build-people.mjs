// People from Microsoft Rocketbox: Blender turns them into light meshes (people.py), this script adds one small picture per
// person and packs everything. Usage: node scripts/assets/build-people.mjs <folder with the output of people.py>
import { mkdirSync, readdirSync, readFileSync, statSync, writeFileSync } from 'node:fs'
import { NodeIO } from '@gltf-transform/core'
import { ALL_EXTENSIONS, EXTTextureWebP } from '@gltf-transform/extensions'
import { meshopt, prune, weld } from '@gltf-transform/functions'
import { MeshoptEncoder } from 'meshoptimizer'
import sharp from 'sharp'

const FROM = process.argv[2], RAW = 'assets-src/raw/rocketbox/people', TO = 'src/entities/character/assets'
/** The player is seen from close by all the time. */
const LARGE = 'Male_Adult_10', SQUARE = 640, LARGE_SQUARE = 1024

/** Reads an uncompressed picture of 24 or 32 bits. */
function readTga(file) {
  const data = readFileSync(file), [idLength, , kind] = data, width = data.readUInt16LE(12), height = data.readUInt16LE(14), bits = data[16], fromTop = (data[17] & 32) !== 0
  if (kind !== 2 || (bits !== 24 && bits !== 32)) throw new Error(`${file}: kind ${kind} with ${bits} bits is not supported`)
  const step = bits / 8, start = 18 + idLength, out = Buffer.alloc(width * height * 4)
  for (let y = 0; y < height; y++) {
    const row = fromTop ? y : height - 1 - y
    for (let x = 0; x < width; x++) {
      const i = start + (row * width + x) * step, o = (y * width + x) * 4
      out[o] = data[i + 2]; out[o + 1] = data[i + 1]; out[o + 2] = data[i]; out[o + 3] = step === 4 ? data[i + 3] : 255
    }
  }
  return sharp(out, { raw: { width, height, channels: 4 } })
}

/** Body and head as squares side by side, hair with holes in a square of half the size at the top right. */
async function sheet(name, map, size, background) {
  const files = readdirSync(`${RAW}/${name}`), find = (part) => files.find((file) => file.endsWith(`_${part}_${map}.tga`))
  const parts = [['body', 0, size], ['head', size, size], ['opacity', size * 2, size / 2]].filter(([part]) => find(part))
  const composite = await Promise.all(parts.map(async ([part, left, side]) => ({ input: await readTga(`${RAW}/${name}/${find(part)}`).resize(side, side).png().toBuffer(), left, top: 0 })))
  return sharp({ create: { width: size * 2.5, height: size, channels: 4, background } }).composite(composite)
}

await MeshoptEncoder.ready
const io = new NodeIO().registerExtensions(ALL_EXTENSIONS).registerDependencies({ 'meshopt.encoder': MeshoptEncoder })
mkdirSync(TO, { recursive: true })
let bytes = 0
for (const file of readdirSync(FROM).filter((file) => file.endsWith('.glb') && file !== 'gear.glb')) {
  const name = file.slice(0, -4), document = await io.read(`${FROM}/${file}`), size = name === LARGE ? LARGE_SQUARE : SQUARE
  document.createExtension(EXTTextureWebP).setRequired(true)
  const [colour, normal] = await Promise.all([
    sheet(name, 'color', size, { r: 60, g: 45, b: 38, alpha: 0 }).then((s) => s.webp({ quality: 82, alphaQuality: 80 }).toBuffer()),
    sheet(name, 'normal', size, { r: 128, g: 128, b: 255, alpha: 1 }).then(async (s) => sharp(await s.png().toBuffer()).removeAlpha().webp({ quality: 78 }).toBuffer()),
  ])
  const material = document.createMaterial('person').setRoughnessFactor(0.8).setMetallicFactor(0).setAlphaMode('MASK').setAlphaCutoff(0.4)
    .setBaseColorTexture(document.createTexture('colour').setImage(colour).setMimeType('image/webp')).setNormalTexture(document.createTexture('normal').setImage(normal).setMimeType('image/webp'))
  for (const mesh of document.getRoot().listMeshes()) for (const part of mesh.listPrimitives()) part.setMaterial(material)
  await document.transform(weld(), prune(), meshopt({ encoder: MeshoptEncoder, level: 'medium' }))
  const to = `${TO}/${name.toLowerCase().replaceAll('_', '-')}.glb`
  await io.write(to, document)
  bytes += statSync(to).size
  console.log(to, (statSync(to).size / 1024).toFixed(0), 'KB')
}

const gear = await io.read(`${FROM}/gear.glb`)                     // made by gear.py
await gear.transform(weld(), meshopt({ encoder: MeshoptEncoder, level: 'medium' }))
await io.write(`${TO}/gear.glb`, gear)
console.log('gear', (statSync(`${TO}/gear.glb`).size / 1024).toFixed(0), 'KB')

/** Movements as one block of numbers: rotations in 16 bits, the pelvis in tenths of a millimetre, and a table of what is where. */
const moves = JSON.parse(readFileSync(`${FROM}/moves.json`)), numbers = [], table = {}
for (const [name, { rate, frames, speed, pelvis, tracks }] of Object.entries(moves)) {
  const still = {}, moving = {}
  for (const [bone, values] of Object.entries(tracks)) {
    const first = values.slice(0, 4), moved = values.some((value, i) => Math.abs(value - first[i % 4]) > 0.004)
    if (!moved) still[bone] = first
    else { moving[bone] = numbers.length; numbers.push(...values.map((value) => Math.round(value * 32767))) }
  }
  table[name] = { rate, frames, speed, pelvis: numbers.length, still, moving }
  numbers.push(...pelvis.map((value) => Math.round(value * 10000)))
}
writeFileSync(`${TO}/moves.bin`, Buffer.from(Int16Array.from(numbers).buffer))
writeFileSync(`${TO}/moves.json`, JSON.stringify(table))
console.log('moves', (statSync(`${TO}/moves.bin`).size / 1024).toFixed(0), 'KB,', (statSync(`${TO}/moves.json`).size / 1024).toFixed(0), 'KB; people', (bytes / 1024 / 1024).toFixed(1), 'MB')
