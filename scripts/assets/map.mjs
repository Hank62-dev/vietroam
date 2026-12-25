// Paints the relief under the map of Việt Nam: node scripts/assets/map.mjs [out.webp]
//
// Everything is drawn from map-points.json, whose points were placed by hand; no map data was copied. Not for navigation.
// The numbers of `project` are repeated in src/widgets/vietnam-map/outline.ts.
import { readFileSync } from 'node:fs'
import { fileURLToPath } from 'node:url'
import sharp from 'sharp'

const OUT = process.argv[2] ?? fileURLToPath(new URL('../../src/widgets/vietnam-map/assets/relief.webp', import.meta.url))
const WIDTH = 540, HEIGHT = 628, WEST = 101.3, NORTH = 23.75, SCALE = 36.5, FINE = 3, W = WIDTH * FINE, H = HEIGHT * FINE, N = W * H
const project = ([east, north]) => [(east - WEST) * SCALE * 0.96 * FINE, (NORTH - north) * SCALE * FINE]
const data = JSON.parse(readFileSync(new URL('./map-points.json', import.meta.url), 'utf8'))
const field = (make) => { const out = new Float32Array(N); for (let y = 0, i = 0; y < H; y++) for (let x = 0; x < W; x++, i++) out[i] = make(x, y, i); return out }
const clamp = (v, a = 0, b = 1) => (v < a ? a : v > b ? b : v)

/** The same chances every time. */
function dice(seed) { let s = seed * 7919 + 17; return () => { s = (s * 16807) % 2147483647; return s / 2147483647 } }
const hash = (x, y, s) => { let h = Math.imul(x, 374761393) ^ Math.imul(y, 668265263) ^ Math.imul(s, 2147483629); h = Math.imul(h ^ (h >>> 13), 1274126177); return ((h ^ (h >>> 16)) >>> 0) / 4294967296 }
function noise(x, y, seed) { const a = Math.floor(x), b = Math.floor(y), u = x - a, v = y - b, s = u * u * u * (u * (u * 6 - 15) + 10), t = v * v * v * (v * (v * 6 - 15) + 10); const p = hash(a, b, seed), q = hash(a + 1, b, seed), r = hash(a, b + 1, seed), w = hash(a + 1, b + 1, seed); return p + (q - p) * s + (r - p) * t + (p - q - r + w) * s * t }
function fractal(x, y, cells, seed, steps, ridged) { let sum = 0, weight = 1, all = 0, f = cells / W; for (let i = 0; i < steps; i++) { const n = noise(x * f + i * 17.3, y * f + i * 9.1, seed + i); sum += (ridged ? 1 - Math.abs(n * 2 - 1) * 1.6 : n) * weight; all += weight; weight *= 0.52; f *= 2.03 } return sum / all }

/** A coast between two points is never straight: halves every piece a few times and pushes the middle aside. */
function crooked(points, amount, seed, closed = true) {
  const next = dice(seed); let line = points.map(project)
  if (closed) line.push(line[0])
  for (let k = 0; k < 4; k++) line = line.flatMap((b, i) => { if (!i) return [b]; const a = line[i - 1], push = (next() + next() + next() - 1.5) * 1.1 * amount; return [[(a[0] + b[0]) / 2 - (b[1] - a[1]) * push, (a[1] + b[1]) / 2 + (b[0] - a[0]) * push], b] })
  return line
}
const path = (line, closed = true) => `M${line.map(([x, y]) => `${x.toFixed(1)} ${y.toFixed(1)}`).join('L')}${closed ? 'Z' : ''}`
/** Lets the picture library fill shapes with soft edges. */
async function raster(body) {
  const raw = await sharp(Buffer.from(`<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${H}"><rect width="100%" height="100%"/><g fill="#fff" stroke="none">${body}</g></svg>`), { unlimited: true }).removeAlpha().extractChannel(0).raw().toBuffer()
  return Float32Array.from(raw, (v) => v / 255)
}
/** Three passes of a sliding mean look like a real blur. */
function blur(from, radius) {
  const r = Math.max(Math.round(radius), 1); let a = Float32Array.from(from), b = new Float32Array(N)
  const pass = (src, dst, lines, long, stepLine, step) => { for (let l = 0; l < lines; l++) { const o = l * stepLine; let sum = 0; for (let k = -r; k <= r; k++) sum += src[o + clamp(k, 0, long - 1) * step]; for (let k = 0; k < long; k++) { dst[o + k * step] = sum / (2 * r + 1); sum += src[o + Math.min(k + r + 1, long - 1) * step] - src[o + Math.max(k - r, 0) * step] } } }
  for (let i = 0; i < 3; i++) { pass(a, b, H, W, W, 1); pass(b, a, W, H, 1, W) }
  return a
}
/** Distance in pixels to the nearest point where `there` is true. */
function distance(there) {
  const out = new Float32Array(N), long = Math.max(W, H), f = new Float64Array(long), v = new Int32Array(long), z = new Float64Array(long + 1)
  for (let i = 0; i < N; i++) out[i] = there(i) ? 0 : 1e10
  const line = (o, n, step) => {
    for (let q = 0; q < n; q++) f[q] = out[o + q * step]
    let k = 0; v[0] = 0; z[0] = -1e20; z[1] = 1e20
    for (let q = 1; q < n; q++) { let s; do { s = (f[q] + q * q - f[v[k]] - v[k] * v[k]) / (2 * q - 2 * v[k]) } while (s <= z[k] && --k >= 0); k++; v[k] = q; z[k] = s; z[k + 1] = 1e20 }
    k = 0
    for (let q = 0; q < n; q++) { while (z[k + 1] < q) k++; out[o + q * step] = (q - v[k]) ** 2 + f[v[k]] }
  }
  for (let x = 0; x < W; x++) line(x, H, W)
  for (let y = 0; y < H; y++) line(y * W, W, 1)
  return out.map(Math.sqrt)
}
const hexed = (c) => [1, 3, 5].map((i) => parseInt(c.slice(i, i + 2), 16) / 255)
const ramp = (stops) => { const list = stops.map(([at, c]) => [at, hexed(c)]); return (v) => { let k = 1; while (k < list.length - 1 && list[k][0] < v) k++; const [a, p] = list[k - 1], [b, q] = list[k], t = clamp((v - a) / (b - a)); return [p[0] + (q[0] - p[0]) * t, p[1] + (q[1] - p[1]) * t, p[2] + (q[2] - p[2]) * t] } }
const blend = (c, to, t) => { c[0] += (to[0] - c[0]) * t; c[1] += (to[1] - c[1]) * t; c[2] += (to[2] - c[2]) * t }

const next = dice(7), bell = () => (next() + next() + next() + next() - 2) * 1.7
const rocksSvg = data.karst.flatMap(([east, north, spread, count]) => Array.from({ length: count }, () => { const [x, y] = project([east + bell() * spread, north + bell() * spread * 0.6]), r = 1 + next() * 2.4; return `<ellipse cx="${x.toFixed(1)}" cy="${y.toFixed(1)}" rx="${r.toFixed(1)}" ry="${(r * 0.8).toFixed(1)}"/>` })).join('')
const countrySvg = `<path d="${path(crooked([...data.coast, ...data.border], 0.12, 3))}"/>${data.islands.map((shape, i) => `<path d="${path(crooked(shape, 0.09, 20 + i))}"/>`).join('')}`
const riversSvg = data.rivers.map(({ wide, line }, i) => { const way = crooked(line, 0.09, 700 + i, false), parts = 6, size = Math.ceil(way.length / parts); return Array.from({ length: parts }, (_, k) => `<path d="${path(way.slice(k * size, (k + 1) * size + 1), false)}" fill="none" stroke="#fff" stroke-linecap="round" stroke-linejoin="round" stroke-width="${(wide * (0.35 + (0.65 * (k + 1)) / parts) * FINE).toFixed(2)}"/>`).join('') }).join('') + data.lakes.map((lake, i) => `<path d="${path(crooked(lake, 0.08, 800 + i))}"/>`).join('')
const [core, others, rocks, rivers] = await Promise.all([raster(countrySvg), raster(data.neighbours.map((shape, i) => `<path d="${path(crooked(shape, 0.12, 60 + i))}"/>`).join('')), raster(rocksSvg), raster(riversSvg)])
const vietnam = field((_, __, i) => Math.max(core[i], rocks[i])), land = field((_, __, i) => Math.max(vietnam[i], others[i]))

// Mountains: each ridge lifts what is near it.
const ridges = data.ridges.map(({ high, wide, line }) => ({ high, wide: wide * SCALE * FINE, line: line.length > 1 ? line.map(project) : [project(line[0]), project(line[0])] }))
const softLand = blur(land, 4)
const height = field((x, y, i) => {
  if (land[i] < 0.02) return 0
  let base = 0
  for (const { high, wide, line } of ridges) {
    let near = 1e9
    for (let k = 1; k < line.length; k++) { const [ax, ay] = line[k - 1], dx = line[k][0] - ax, dy = line[k][1] - ay, t = clamp(((x - ax) * dx + (y - ay) * dy) / Math.max(dx * dx + dy * dy, 1e-6)), ex = x - ax - t * dx, ey = y - ay - t * dy; near = Math.min(near, ex * ex + ey * ey) }
    const s = near / (wide * wide); if (s < 16) base = Math.max(base, high * Math.exp(-s)) + 0.18 * high * Math.exp(-s / 2.56)
  }
  const wx = 9 * (noise(x / 60, y / 60, 31) - 0.5), wy = 9 * (noise(x / 60, y / 60, 47) - 0.5)
  return Math.max((base * (0.3 + 1.05 * fractal(x + wx, y + wy, 21, 100, 6, true)) + 0.05 * fractal(x, y, 9, 200, 4)) * Math.min(softLand[i], 1), rocks[i] * 0.5)
})

// Light from the north west, and a softer one from above
const smooth = blur(height, 1), unit = (v) => { const l = Math.hypot(...v); return v.map((p) => p / l) }, main = unit([-0.62, -0.66, 0.62]), soft = unit([0.3, -0.5, 0.9]), flat = 0.72 * main[2] + 0.28 * soft[2]
const shade = field((x, y, i) => { const gx = (smooth[i + (x < W - 1 ? 1 : 0)] - smooth[i - (x ? 1 : 0)]) * 30, gy = (smooth[i + (y < H - 1 ? W : 0)] - smooth[i - (y ? W : 0)]) * 30, l = Math.hypot(gx, gy, 1); const by = (v) => Math.max((-gx * v[0] - gy * v[1] + v[2]) / l, 0); return (0.72 * by(main) + 0.28 * by(soft)) / flat })

const away = distance((i) => land[i] >= 0.5), whole = distance((i) => vietnam[i] < 0.5), outside = distance((i) => vietnam[i] >= 0.5), inner = distance((i) => land[i] < 0.5), toOthers = distance((i) => others[i] > 0.5 && vietnam[i] < 0.4)
const cast = blur(vietnam, 6), inside = blur(vietnam, 1), atolls = data.atolls.map(([east, north, size]) => [...project([east, north]), size * 1.35])

const heights = ramp([[0, '#9fc27a'], [0.08, '#b4cb82'], [0.22, '#d3d08c'], [0.5, '#dfbf76'], [0.9, '#c99657'], [1.5, '#a87146'], [2.2, '#94694f'], [3, '#efe2d2']]), depths = ramp([[0, '#c2e3d0'], [0.16, '#93cfc6'], [0.36, '#5db0b5'], [0.62, '#37899b'], [1, '#1f6079']])
const SAND = hexed('#f0dfae'), WOODS = hexed('#4f8148'), FOREIGN = hexed('#e8dec6'), REEF = hexed('#c4f2df'), FOAM = hexed('#f2fbf2'), RIVER = hexed('#2f8aa3'), RIVER_ABROAD = hexed('#a3c6c6'), INK = hexed('#25393a'), SEAL = hexed('#b3261e'), EARTH = hexed('#7c2f1d'), PAPER = hexed('#f4e3bd')
const pixels = Buffer.alloc(N * 3)
for (let y = 0, i = 0; y < H; y++) for (let x = 0; x < W; x++, i++) {
  let c
  if (land[i] < 0.999) {
    const far = away[i] / FINE
    c = depths(clamp(clamp(far / 120) ** 0.62 + 0.11 * (fractal(x, y, 5, 400, 4) - 0.5)))
    const chop = (noise(x / 9, y / 3.4, 500) - 0.5) * 0.045 + (noise(x / 3.2, y / 1.6, 501) - 0.5) * 0.03; c = c.map((v) => v + chop)
    let reef = 0
    for (const [k, [ax, ay, size]] of atolls.entries()) { const dx = x - ax, dy = y - ay; if (Math.abs(dx) > 26 || Math.abs(dy) > 26) continue; const r = Math.hypot(dx, dy * 1.25) / FINE, turn = Math.atan2(dy, dx), edge = size * (1 + 0.16 * Math.sin(turn * 3 + k) + 0.1 * Math.sin(turn * 5 + k * 2)); reef = Math.max(reef, Math.exp(-(((r - edge) / 0.9) ** 2)) * 0.95, 0.55 * Math.exp(-((r / (edge * 1.15)) ** 4)), 0.4 * Math.exp(-((r / (edge * 2.6)) ** 2))) }
    blend(c, REEF, reef)
    for (const [k, [ax, ay, size]] of atolls.entries()) if (k % 3 !== 2) { const r = Math.hypot((x - ax) * 0.9, (y - ay) * 1.3) / FINE / size; if (r < 1) blend(c, SAND, clamp((0.62 - r) * 6)); if (r < 0.5) blend(c, WOODS, clamp((0.36 - r) * 7) * 0.8) }
    for (const [k, at] of [3.2, 7.4, 12.8, 19.6].entries()) blend(c, FOAM, Math.exp(-(((far - at) / 0.42) ** 2)) * (0.42 - 0.085 * k))
  } else c = [0, 0, 0]
  if (land[i] > 0.001) {
    const h = height[i], own = heights(h), grow = clamp((h - 0.14) * 4) * clamp(1.9 - h) * (0.35 + 0.65 * fractal(x, y, 30, 620, 3))
    blend(own, WOODS, 0.42 * grow)
    const field_ = 1 + 0.16 * (noise(Math.floor(x / 5) * 0.9, Math.floor(y / 4) * 0.9, 300) - 0.5) * clamp(1 - h * 9), bright = (0.4 + 0.62 * shade[i]) * field_
    const ground = own.map((v) => v * bright), grey = (ground[0] + ground[1] + ground[2]) / 3, abroad = ground.map((v) => (v * 0.32 + grey * 0.68) * 0.46); for (let k = 0; k < 3; k++) abroad[k] += FOREIGN[k] * 0.52
    blend(abroad, ground, clamp(inside[i] * 1.6 - 0.3))
    if (rivers[i] > 0) blend(abroad, vietnam[i] > 0.5 ? RIVER : RIVER_ABROAD, rivers[i] * 0.92)
    blend(c, abroad, land[i])
  }
  // Dark ink along the coast, a red seam along the border
  const coast = land[i] >= 0.5 ? inner[i] : away[i]; blend(c, INK, Math.exp(-((coast / 1.8) ** 2)) * (0.3 + 0.55 * clamp(vietnam[i] + (outside[i] < 4 ? 1 : 0))))
  if (vietnam[i] > 0.5) {
    blend(c, EARTH, Math.exp(-whole[i] / 16) * 0.15)
    blend(c, SEAL, 0.85 * Math.exp(-(((whole[i] - 3) / 2.5) ** 2)) * clamp((9 - toOthers[i]) / 3))
  } else { const dx = Math.max(x - 7, 0), dy = Math.max(y - 6, 0); const dark = 1 - 0.36 * cast[dy * W + dx]; c = c.map((v) => v * dark) }
  // Old paper: fibres, folds, and darker edges
  let grain = (noise(x / 2.1, y / 2.1, 900) - 0.5) * 0.05 + (fractal(x, y, 4, 910, 3) - 0.5) * 0.08
  for (const f of [W / 3, (2 * W) / 3]) grain += -0.06 * Math.exp(-(((x - f) / 2.2) ** 2)) + 0.045 * Math.exp(-(((x - f - 5) / 4) ** 2))
  for (const f of [H / 4, H / 2, (3 * H) / 4]) grain += -0.06 * Math.exp(-(((y - f) / 2.2) ** 2)) + 0.045 * Math.exp(-(((y - f - 5) / 4) ** 2))
  const rim = (1 + grain) * (1 - 0.2 * Math.exp(-Math.min(x, y, W - x, H - y) / FINE / 22))
  c = c.map((v) => v * rim); blend(c, PAPER, 0.06)
  for (let k = 0; k < 3; k++) pixels[i * 3 + k] = Math.round(clamp(c[k]) * 255)
}
const { size } = await sharp(pixels, { raw: { width: W, height: H, channels: 3 } }).sharpen({ sigma: 0.8 }).webp({ quality: 72, effort: 6 }).toFile(OUT)
console.log(OUT, Math.round(size / 1024), 'KB')
