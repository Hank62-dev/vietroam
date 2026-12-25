const fract = (x: number) => x - Math.floor(x)
const hash = (x: number, y: number) => fract(Math.sin(x * 127.1 + y * 311.7) * 43758.5453)
const smooth = (t: number) => t * t * (3 - 2 * t)
const mix = (a: number, b: number, t: number) => a + (b - a) * t

/** Repeatable value noise, 0 to 1. */
export function noise2(x: number, y: number): number {
  const ix = Math.floor(x), iy = Math.floor(y), u = smooth(x - ix), v = smooth(y - iy)
  return mix(mix(hash(ix, iy), hash(ix + 1, iy), u), mix(hash(ix, iy + 1), hash(ix + 1, iy + 1), u), v)
}

/** Several layers of noise, each finer and weaker than the last, 0 to 1. */
export function fbm2(x: number, y: number, octaves = 4): number {
  let sum = 0, weight = 0.5, total = 0
  for (let i = 0; i < octaves; i++, x *= 2.03, y *= 2.03, weight /= 2) {
    sum += noise2(x, y) * weight
    total += weight
  }
  return sum / total
}
