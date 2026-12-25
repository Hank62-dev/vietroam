// Turns the downloaded surfaces (assets-src/raw/polyhaven/surfaces) into two small pictures each:
// <name>.webp is the colour, <name>-relief.webp holds the slope in red and green and the roughness in blue.
import { mkdirSync, statSync, writeFileSync } from 'node:fs'
import sharp from 'sharp'

const FROM = 'assets-src/raw/polyhaven/surfaces', TO = 'src/shared/nature/assets/surfaces', SIZE = 1024
/** Name in the game, and the surface it comes from. The order is the order of the layers. */
const LAYERS = {
  sand: 'coast_sand_01', damp: 'damp_beach_sand', grass: 'leafy_grass', scrub: 'sparse_grass', hill: 'aerial_grass_rock',
  brick: 'red_brick', asphalt: 'asphalt_04', paving: 'brick_pavement_02', plaster: 'worn_plaster_wall', stucco: 'yellow_plaster',
  roof: 'clay_roof_tiles', palm: 'palm_tree_bark', bark: 'bark_brown_02', planks: 'weathered_planks', concrete: 'concrete_pavement', karst: 'marble_cliff_01', cavern: 'marble_cliff_05',
}

const linear = (value) => (value <= 0.04045 ? value / 12.92 : ((value + 0.055) / 1.055) ** 2.4)
const raw = (id, map) => sharp(`${FROM}/${id}/${map}.jpg`).resize(SIZE, SIZE).removeAlpha().toColourspace('srgb').raw().toBuffer()

mkdirSync(TO, { recursive: true })
let bytes = 0
const layers = await Promise.all(Object.entries(LAYERS).map(async ([name, id]) => {
  const [colour, normal, arm] = await Promise.all([raw(id, 'Diffuse'), raw(id, 'nor_gl'), raw(id, 'arm')])
  const relief = Buffer.alloc(normal.length), mean = [0, 0, 0]
  for (let i = 0; i < colour.length; i += 3) {
    const shade = 0.45 + 0.55 * (arm[i] / 255)                     // hollows get less light from the sky
    for (let c = 0; c < 3; c++) { colour[i + c] = Math.round(colour[i + c] * shade ** 0.6); mean[c] += linear(colour[i + c] / 255) }
    relief[i] = normal[i]; relief[i + 1] = normal[i + 1]; relief[i + 2] = arm[i + 1]
  }
  const options = { raw: { width: SIZE, height: SIZE, channels: 3 } }
  await Promise.all([sharp(colour, options).webp({ quality: 74 }).toFile(`${TO}/${name}.webp`), sharp(relief, options).webp({ quality: 72 }).toFile(`${TO}/${name}-relief.webp`)])
  bytes += statSync(`${TO}/${name}.webp`).size + statSync(`${TO}/${name}-relief.webp`).size
  return [name, mean.map((sum) => Number((sum / (SIZE * SIZE)).toFixed(4)))]
}))
writeFileSync(`${TO}/means.json`, `${JSON.stringify(Object.fromEntries(layers), null, 2)}\n`)
console.log(`${layers.length} surfaces, ${(bytes / 1024 / 1024).toFixed(1)} MB`)
