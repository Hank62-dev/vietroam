import { DataArrayTexture, LinearFilter, LinearMipmapLinearFilter, NoColorSpace, RepeatWrapping, SRGBColorSpace } from 'three'
import means from '../assets/surfaces/means.json'
import { bayUniforms } from '../shaders/common'

// Photographed surfaces from Poly Haven, all in one stack, so that a whole street costs a single draw call.

const files = import.meta.glob<string>('../assets/surfaces/*.webp', { eager: true, query: '?url', import: 'default' })

export const LAYERS = Object.keys(means) as (keyof typeof means)[]
const fileOf = (name: string) => files[`../assets/surfaces/${name}.webp`]!

/** For shaders: the number of each layer, and its average colour. */
export const surfacesGlsl = /* glsl */ `
  uniform sampler2DArray uColours, uReliefs;
  ${LAYERS.map((name, i) => `const float ${name.toUpperCase()} = ${i}.0; const vec3 ${name.toUpperCase()}_MEAN = vec3(${means[name].join(', ')});`).join('\n  ')}
`

function stack(size: number, colours: boolean) {
  const texture = new DataArrayTexture(new Uint8Array(size * size * 4 * LAYERS.length), size, size, LAYERS.length)
  texture.colorSpace = colours ? SRGBColorSpace : NoColorSpace
  texture.wrapS = texture.wrapT = RepeatWrapping
  texture.magFilter = LinearFilter
  texture.minFilter = LinearMipmapLinearFilter
  texture.generateMipmaps = true
  texture.anisotropy = 4
  return texture
}

const byte = (value: number) => Math.round((value <= 0.0031308 ? value * 12.92 : 1.055 * value ** (1 / 2.4) - 0.055) * 255)

/** One pixel per surface: what is shown until the pictures have arrived. */
function plainSurfaces() {
  const colours = stack(1, true), reliefs = stack(1, false)
  for (const [i, name] of LAYERS.entries()) {
    colours.image.data!.set([...means[name].map(byte), 255], i * 4)
    reliefs.image.data!.set([128, 128, 215, 255], i * 4)
  }
  return [colours, reliefs] as const
}

let loading: Promise<void> | undefined

export function loadSurfaces(size: number): Promise<void> {
  if (loading) return loading
  const set = ([colours, reliefs]: readonly [DataArrayTexture, DataArrayTexture]) => {
    colours.needsUpdate = reliefs.needsUpdate = true
    for (const [uniform, texture] of [[bayUniforms.uColours, colours], [bayUniforms.uReliefs, reliefs]] as const) { uniform.value?.dispose(); uniform.value = texture }
  }
  set(plainSurfaces())
  const full = [stack(size, true), stack(size, false)] as const, canvas = document.createElement('canvas')
  canvas.width = canvas.height = size
  const pen = canvas.getContext('2d', { willReadFrequently: true })!
  return (loading = Promise.all(LAYERS.flatMap((name, layer) => [name, `${name}-relief`].map(async (file, i) => {
    const response = await fetch(fileOf(file))
    if (!response.ok) throw new Error(`${file}: ${response.status}`)
    const picture = await createImageBitmap(await response.blob(), { colorSpaceConversion: 'none' })
    pen.drawImage(picture, 0, 0, size, size)
    picture.close()
    full[i]!.image.data!.set(pen.getImageData(0, 0, size, size).data, layer * size * size * 4)
  }))).then(() => set(full)))
}
