import type { BufferGeometry } from 'three'
import { ball, box, cone, frustum, move, ring, rod, soft, turned } from '@/shared/lib/mesh-kit'
import type { Block, Vec3 } from '@/shared/lib/world'
import { beam, chance, range } from './build'

// Rows of narrow houses with a shop below, and what stands on the pavement in front of them. Fronts look to +z.

export type Style = 'old' | 'french' | 'modern' | 'wood'
export type Goods = 'lanterns' | 'silk' | 'baskets' | 'flowers' | 'fruit' | 'hats' | 'pots' | 'cafe' | 'books' | 'sacks'
export interface HouseLook { w: number; d: number; floors: number; style: Style; wall: string; shutter: string; tile?: string; goods?: Goods | null; awning?: string | null; seed: number }

const WHITE = '#ece6d6', DARK = '#1b1a18', IRON = '#2a2d2e', BRIGHT = ['#c23a2c', '#e0a032', '#2f6d6a', '#7a3a78', '#3f7a3a', '#d8d2c0', '#c9607a', '#2d63a8']
const pick = <T>(list: readonly T[], seed: number) => list[Math.floor(chance(seed) * list.length)]!

/** What a shop shows, in a recess `w` wide and 2.4 m deep that starts at z = 0 and goes back. Its ceiling is at `top`. */
function display(goods: Goods, w: number, seed: number, top: number): BufferGeometry[] {
  const across = (count: number, i: number) => -w / 2 + 0.3 + ((w - 0.6) * (i + 0.5)) / count, shelf = (y: number, z: number, d = 0.4) => box(w - 0.35, 0.05, d, '#8a6a48', { at: [0, y, z], surface: 'planks' })
  /** What carries it all: sides for the shelves, bars on two posts, cords from the ceiling. */
  const sides = (high: number, z: number, d = 0.4) => [-1, 1].map((k) => box(0.04, high, d, '#7a5a3c', { at: [k * (w / 2 - 0.17), high / 2, z], surface: 'planks' }))
  const bars = (heights: number[], z: number) => [...[-1, 1].map((k) => rod(0.022, 0.022, Math.max(...heights) + 0.12, '#6a4a30', { at: [k * (w / 2 - 0.12), (Math.max(...heights) + 0.12) / 2, z] }, 6)), ...heights.map((y) => rod(0.014, 0.014, w - 0.24, '#6a4a30', { at: [0, y, z], turn: [0, 0, Math.PI / 2] }, 5))]
  const cord = (x: number, y: number, z: number) => (top - y > 0.02 ? [rod(0.006, 0.006, top - y, '#3a3029', { at: [x, (top + y) / 2, z] }, 4)] : [])
  if (goods === 'lanterns') return range(16, (i) => { const x = across(5, i % 5) + (chance(i + seed) - 0.5) * 0.2, y = 2.55 - Math.floor(i / 5) * 0.5 - chance(i) * 0.15, z = 0.15 - Math.floor(i / 5) * 0.55, size = 0.14 + chance(i + seed * 2) * 0.1, paint = pick(BRIGHT, i + seed); return [...cord(x, y + size, z), ball(size, paint, { at: [x, y, z], scale: [1, 1.15, 1], surface: i % 3 ? 'plain' : 'lamp' }, 10), rod(0.012, 0.012, 0.16, '#c9992f', { at: [x, y - size - 0.1, z] }, 5)] }).flat()
  if (goods === 'silk') return [...sides(2, -1.6), rod(0.014, 0.014, w - 0.3, '#6a4a30', { at: [0, 2.38, -0.1], turn: [0, 0, Math.PI / 2] }, 5), ...[-1, 1].flatMap((k) => cord(k * (w / 2 - 0.4), 2.38, -0.1)), shelf(0.5, -1.4, 0.7), shelf(1.25, -1.6), shelf(1.95, -1.6), ...range(30, (i) => rod(0.075, 0.075, 0.62, pick(BRIGHT, i * 3 + seed), { at: [across(10, i % 10), 0.62 + Math.floor(i / 10) * 0.74, -1.45], turn: [Math.PI / 2, 0, 0] }, 9)), ...range(4, (i) => box(0.42, 1.25, 0.05, pick(BRIGHT, i + seed * 5), { at: [across(4, i), 1.75, -0.1], turn: [0, (chance(i) - 0.5) * 0.5, 0] }))]
  if (goods === 'baskets') return [...bars([1.42, 1.77, 2.12], -1.24), ...range(20, (i) => { const r = 0.16 + chance(i + seed) * 0.13; return turned([[r * 0.7, 0], [r, r * 0.7], [r * 1.05, r * 0.75], [r * 0.9, r * 0.7], [r * 0.6, 0.02]], pick(['#c9a35c', '#b98a4a', '#d8b877', '#8a6236'], i + seed), { at: [across(6, i % 6), i < 12 ? Math.floor(i / 6) * 0.24 : 1.3 + (i % 3) * 0.35, i < 12 ? -0.15 - Math.floor(i / 6) * 0.35 : -1.2], turn: i < 12 ? [0, i, 0] : [Math.PI / 2, 0, 0], surface: 'planks' }, 14) })]
  if (goods === 'flowers') return range(12, (i) => { const x = across(6, i % 6), z = 0.1 - Math.floor(i / 6) * 0.5, y = Math.floor(i / 6) * 0.35, paint = pick(['#d8433c', '#f2c33c', '#f0ead8', '#d97aa8', '#e8893a', '#a05ab0'], i * 5 + seed); return [turned([[0.12, 0], [0.16, 0.3], [0.14, 0.3], [0.1, 0.02]], '#4b6a72', { at: [x, y, z] }, 10), ball(0.19, '#4d8a34', { at: [x, y + 0.42, z], scale: [1, 0.7, 1], surface: 'leaves' }, 8), ...range(9, (k) => ball(0.055, paint, { at: [x + Math.cos(k * 2.4) * 0.05 * Math.sqrt(k) * 1.1, y + 0.56 + 0.05 * Math.sin(k * 3), z + Math.sin(k * 2.4) * 0.05 * Math.sqrt(k) * 1.1] }, 6))] }).flat()
  if (goods === 'fruit') return [frustum(w - 0.4, 1.1, w - 0.4, 0.9, 0.55, '#8a6a48', { at: [0, 0, -0.5], surface: 'planks' }), ...range(48, (i) => ball(0.07, pick(['#e8a92c', '#c8432c', '#7fa83a', '#e07a2c', '#d8c43c'], Math.floor(i / 8) * 3 + seed), { at: [across(12, i % 12) + (chance(i) - 0.5) * 0.04, 0.62 + (i % 3) * 0.05, -0.2 - Math.floor(i / 12) * 0.17] }, 7))]
  if (goods === 'hats') return [...bars([1, 1.5, 2], -0.96), ...range(18, (i) => cone(0.2, 0.17, pick(['#dcc78f', '#e8d8a8', '#d0b878'], i), { at: [across(6, i % 6), 0.9 + Math.floor(i / 6) * 0.5, -0.9], turn: [Math.PI / 2 - 0.2, 0, 0], surface: 'planks' }, 18))]
  if (goods === 'pots') return [...sides(0.45, -0.8, 0.8), ...sides(1.85, -1.3), shelf(0.45, -0.8, 0.8), shelf(1.15, -1.3), shelf(1.8, -1.3), ...range(24, (i) => { const r = 0.09 + chance(i + seed) * 0.08, row = Math.floor(i / 8); return turned([[r * 0.6, 0], [r, r * 0.9], [r * 0.55, r * 1.9], [r * 0.7, r * 2.1], [r * 0.5, r * 2]], pick(['#e8e4da', '#3f6a9a', '#7a9a86', '#9a5a3a', '#e8e4da'], i * 3 + seed), { at: [across(8, i % 8), [0.48, 1.18, 1.83][row]!, row ? -1.3 : -0.7] }, 12) })]
  if (goods === 'books') return [...sides(2.1, -1.5), shelf(0.4, -1.5), shelf(0.95, -1.5), shelf(1.5, -1.5), shelf(2.05, -1.5), ...range(56, (i) => { const high = 0.24 + chance(i + seed) * 0.12; return box(0.055 + chance(i) * 0.03, high, 0.22, pick(BRIGHT, i * 7 + seed), { at: [across(14, i % 14), 0.43 + Math.floor(i / 14) * 0.55 + high / 2, -1.45] }) }), box(w * 0.6, 0.75, 0.6, '#7a5636', { at: [0, 0.37, -0.4], surface: 'planks' })]
  if (goods === 'sacks') return range(10, (i) => { const x = across(5, i % 5), z = -0.1 - Math.floor(i / 5) * 0.55; return [soft(0.42, 0.55, 0.42, '#c9b48a', { at: [x, 0.27, z] }, 0.12), ball(0.17, pick(['#4a2a18', '#7a4a28', '#2a1a12', '#a8703c'], i + seed), { at: [x, 0.53, z], scale: [1, 0.4, 1] }, 9)] }).flat()
  // A coffee house: tables and stools that come up to the knee
  return range(Math.max(2, Math.round(w / 1.6)), (i) => { const x = across(Math.max(2, Math.round(w / 1.6)), i), z = 0.35; return [box(0.5, 0.04, 0.5, '#8a5a34', { at: [x, 0.44, z], surface: 'planks' }), ...[-1, 1].flatMap((a) => [-1, 1].map((b) => rod(0.018, 0.018, 0.42, '#6a4426', { at: [x + a * 0.2, 0.21, z + b * 0.2] }, 5))), ...[-1, 1].map((a) => soft(0.28, 0.27, 0.28, '#7a4a2a', { at: [x + a * 0.5, 0.14, z] })), rod(0.03, 0.026, 0.09, '#3a2014', { at: [x + 0.08, 0.5, z] }, 9), rod(0.03, 0.03, 0.1, '#d8dcdc', { at: [x - 0.1, 0.5, z + 0.05] }, 9)] }).flat().concat([box(w - 0.6, 1.05, 0.5, '#6a4426', { at: [0, 0.52, -1.7], surface: 'planks' }), ...range(8, (i) => rod(0.05, 0.05, 0.16, pick(BRIGHT, i + seed), { at: [across(8, i), 1.13, -1.7] }, 8))])
}

/** A window with frame, sill and two shutters, its middle at the given place on the front. */
const opening = (x: number, y: number, w: number, h: number, shutter: string | null, seed: number, frame = WHITE): BufferGeometry[] => {
  const lit = chance(seed + 9) < 0.5, ajar = chance(seed) < 0.7 ? 1 : 0
  return [
    box(w, h, 0.08, lit ? '#e8b468' : '#141a1e', { at: [x, y, 0.0], surface: lit ? 'pane' : 'glass' }), box(w + 0.2, 0.1, 0.16, frame, { at: [x, y + h / 2 + 0.05, 0.05] }), box(w + 0.28, 0.08, 0.24, frame, { at: [x, y - h / 2 - 0.04, 0.09] }), ...[-1, 1].map((k) => box(0.09, h, 0.12, frame, { at: [x + k * (w / 2 + 0.04), y, 0.04] })), box(0.04, h, 0.11, frame, { at: [x, y, 0.02] }),
    ...(shutter ? [-1, 1].flatMap((k) => { const wide = w / 2, at: Vec3 = ajar ? [x + k * (w / 2 + wide / 2 + 0.08), y, 0.1] : [x + (k * wide) / 2, y, 0.07]; return [box(wide - 0.02, h, 0.05, shutter, { at }), ...range(5, (i) => box(wide * 0.8, 0.03, 0.075, shutter, { at: [at[0], y - h * 0.4 + (i * h) / 5, at[2]], turn: [0.4, 0, 0] }))] }) : []),
  ]
}

const GROUND = 3.3, STOREY = 3.1
export const heightOf = ({ floors, style }: Pick<HouseLook, 'floors' | 'style'>) => (style === 'wood' ? 2.7 : GROUND) + (floors - 1) * (style === 'wood' ? 2.4 : STOREY)

export function house({ w, d, floors, style, wall, shutter, tile = '#8f4a35', goods = null, awning = null, seed }: HouseLook): BufferGeometry[] {
  const low = style === 'wood' ? 2.7 : GROUND, storey = style === 'wood' ? 2.4 : STOREY, high = heightOf({ floors, style }), skin = style === 'wood' ? 'planks' : 'plaster', deep = 2.6, trim = style === 'modern' ? '#d8d5cb' : WHITE
  const windows = Math.max(1, Math.round(w / 1.9)), parts: BufferGeometry[] = []
  // Shop
  parts.push(box(w, low, d - deep, wall, { at: [0, low / 2, -deep - (d - deep) / 2], surface: skin }), ...[-1, 1].map((k) => box(0.28, low, deep, wall, { at: [k * (w / 2 - 0.14), low / 2, -deep / 2], surface: skin })), box(w, 0.4, deep, wall, { at: [0, low - 0.2, -deep / 2], surface: skin }), box(w - 0.56, 0.08, deep, '#8a8276', { at: [0, 0.04, -deep / 2], surface: 'tiles' }))
  if (goods) parts.push(box(w - 0.6, low - 0.5, 0.05, '#4a3626', { at: [0, low / 2 - 0.2, -deep + 0.05], surface: 'planks' }), ball(0.09, '#ffd9a0', { at: [0, low - 0.62, -1.2], surface: 'lamp' }, 8), ...move(display(goods, w - 0.6, seed, low - 0.48), { at: [0, 0.08, 0] }))
  else parts.push(...range(Math.max(2, Math.round((w - 0.6) / 0.55)), (i, ) => { const count = Math.max(2, Math.round((w - 0.6) / 0.55)), wide = (w - 0.6) / count; return box(wide - 0.03, low - 0.45, 0.07, shutter, { at: [-(w - 0.6) / 2 + wide * (i + 0.5), (low - 0.4) / 2, -0.2], surface: 'planks' }) }))
  if (awning) parts.push(box(w - 0.1, 0.05, 1.7, awning, { at: [0, low - 0.32, 0.75], turn: [0.3, 0, 0], surface: 'stripes' }), box(w - 0.1, 0.22, 0.03, awning, { at: [0, low - 0.68, 1.55], surface: 'stripes' }))
  // Upper floors
  if (floors > 1) parts.push(box(w, high - low, d, wall, { at: [0, (high + low) / 2, -d / 2], surface: skin }))
  for (let f = 1; f < floors; f++) {
    const y = low + (f - 1) * storey
    parts.push(box(w + 0.12, 0.14, 0.24, trim, { at: [0, y + 0.02, 0.06] }))
    for (let i = 0; i < windows; i++) parts.push(...opening(-w / 2 + (w * (i + 0.5)) / windows, y + storey * 0.52, Math.min(0.95, (w / windows) * 0.42), style === 'wood' ? 1.2 : 1.6, style === 'modern' ? null : shutter, seed * 13 + f * 5 + i, trim))
    if (style !== 'wood' && chance(seed + f * 3) < (style === 'modern' ? 0.8 : 0.45)) parts.push(box(w * 0.9, 0.12, 0.95, trim, { at: [0, y + 0.1, 0.48] }), box(w * 0.9, 0.05, 0.05, IRON, { at: [0, y + 1.02, 0.92] }), ...range(Math.round(w * 4), (i) => rod(0.012, 0.012, 0.9, IRON, { at: [-w * 0.44 + (w * 0.88 * i) / (Math.round(w * 4) - 1), y + 0.58, 0.92] }, 4)), ...(chance(seed + f) < 0.6 ? range(3, (i) => ball(0.2, ['#4d8a34', '#c04a6a', '#5a8f3a'][i]!, { at: [(i - 1) * w * 0.27, y + 0.34, 0.72], surface: 'leaves' }, 7)) : []))
  }
  // Roof
  const up = (pieces: BufferGeometry[]) => parts.push(...move(pieces, { at: [0, high, -d / 2] }))
  if (style === 'old' || style === 'wood') up([frustum(w + 0.3, d + 0.9, w + 0.3, 0.25, Math.min(d * 0.26, 2.6), tile, { surface: 'roof' }), ...[-1, 1].map((k) => frustum(0.24, d + 0.3, 0.24, 0.3, Math.min(d * 0.26, 2.6) + 0.25, wall, { at: [k * (w / 2 + 0.06), 0, 0], surface: skin }))])
  else if (style === 'french') up([box(w + 0.5, 0.22, d + 0.5, trim, { at: [0, 0.1, 0] }), frustum(w + 0.2, d + 0.2, w * 0.4, 0.4, 1.9, tile, { at: [0, 0.2, 0], surface: 'roof' })])
  else up([box(w + 0.2, 0.7, d + 0.1, trim, { at: [0, 0.3, 0] }), box(w * 0.5, 2.2, d * 0.3, wall, { at: [w * 0.12, 1.4, -d * 0.2], surface: 'plaster' }), rod(0.55, 0.55, 1.2, '#b9c3c8', { at: [-w * 0.24, 1.6, d * 0.12], turn: [0, 0, Math.PI / 2], surface: 'steel' }, 12), box(1.3, 0.08, 0.8, '#5a6266', { at: [-w * 0.24, 1.0, d * 0.12] }), ...[-0.55, 0.55].flatMap((x) => [-0.32, 0.32].map((z) => rod(0.03, 0.03, 0.4, '#5a6266', { at: [-w * 0.24 + x, 0.8, d * 0.12 + z] }, 5)))])
  return parts
}
/** The same house from afar. */
export function plainHouse({ w, d, floors, style, wall, tile = '#8f4a35' }: HouseLook): BufferGeometry[] {
  const high = heightOf({ floors, style })
  return [box(w, high, d, wall, { at: [0, high / 2, -d / 2], surface: 'facade' }), style === 'modern' ? box(w * 0.5, 2.2, d * 0.3, wall, { at: [w * 0.12, high + 1.4, -d * 0.7] }) : frustum(w + 0.3, d + 0.5, w + 0.3, 0.25, 2, tile, { at: [0, high, -d / 2], surface: 'roof' })]
}

export interface Row {
  /** The line of the fronts. They look to the right of someone who walks from here to there. */
  from: readonly [x: number, z: number]
  to: readonly [x: number, z: number]
  y: number
  depth?: number
  floors?: readonly [number, number]
  styles: readonly Style[]
  walls: readonly string[]
  shutters: readonly string[]
  tile?: string
  goods?: readonly (Goods | null)[]
  awnings?: readonly (string | null)[]
  width?: readonly [number, number]
  seed: number
}
export interface Placed { look: HouseLook; at: Vec3; yaw: number; high: number }

/** Houses wall to wall along a line. */
export function row({ from: [x0, z0], to: [x1, z1], y, depth = 11, floors = [2, 3], styles, walls, shutters, tile, goods = [null], awnings = [null], width = [3.6, 5.4], seed }: Row): Placed[] {
  const long = Math.hypot(x1 - x0, z1 - z0), dx = (x1 - x0) / long, dz = (z1 - z0) / long, yaw = Math.atan2(-dz, dx), widths: number[] = []
  let sum = 0
  for (let i = 0; sum < long - width[0] * 0.6; i++) { const w = width[0] + chance(seed + i * 3.7) * (width[1] - width[0]); widths.push(w); sum += w }
  let at = 0
  return widths.map((wide, i): Placed => {
    const w = (wide * long) / sum, s = seed * 17 + i * 5, style = pick(styles, s), mid = at + w / 2, count = floors[0] + Math.floor(chance(s + 1) * (floors[1] - floors[0] + 1)), look: HouseLook = { w: w - 0.04, d: depth, floors: count, style, wall: pick(walls, s + 2), shutter: pick(shutters, s + 3), tile, goods: pick(goods, s + 4), awning: pick(awnings, s + 5), seed: s }
    at += w
    return { look, at: [x0 + dx * mid, y, z0 + dz * mid], yaw, high: heightOf(look) }
  })
}
export const drawRow = (houses: readonly Placed[], far = false): BufferGeometry[] => houses.flatMap(({ look, at, yaw }) => move((far ? plainHouse : house)(look), { at, turn: [0, yaw, 0] }))
/** Which words over a door fit what is sold behind it. */
const FITS: Record<Goods, RegExp> = {
  lanterns: /ĐÈN/, silk: /LỤA|VẢI|MAY|ÁO|THỔ CẨM|KHĂN/, baskets: /MÂY|TRE|ĐỒ GỖ|NGƯ CỤ|GHE XUỒNG/, flowers: /HOA/, fruit: /TRÁI|BƠ SÁP|MẬN|MỨT|ĐẶC SẢN/, hats: /NÓN/, pots: /GỐM/, books: /SÁCH|TRANH/,
  sacks: /TIÊU|CÀ PHÊ RANG|THUỐC BẮC|TRÀ (?!SỮA)|TẠP HÓA|KHÔ MỰC|MẬT ONG/, cafe: /CÀ PHÊ(?! RANG)|TRÀ|PHỞ|BÚN|BÁNH|CƠM|CHÈ|HỦ TIẾU|NEM|MÌ|CAO LẦU|HẢI SẢN|KEM|ĐỒ NƯỚNG|Ô MAI|MÈ XỬNG/,
}
const NAMES: Record<Goods, readonly string[]> = { lanterns: ['ĐÈN LỒNG'], silk: ['TIỆM VẢI', 'MAY ĐO'], baskets: ['MÂY TRE ĐAN'], flowers: ['HOA TƯƠI'], fruit: ['TRÁI CÂY'], hats: ['NÓN LÁ'], pots: ['GỐM SỨ'], books: ['NHÀ SÁCH'], sacks: ['TẠP HÓA', 'NÔNG SẢN'], cafe: ['CÀ PHÊ'] }
/** The name over a shop: one of the town's own `words` that fits its goods. Behind closed shutters it may be anything that is not sold from a shelf. */
export function shopName({ goods }: HouseLook, words: readonly string[], n: number): string {
  const shelves = Object.entries(FITS).filter(([kind]) => kind !== 'cafe').map(([, fits]) => fits), own = words.filter((word) => (goods ? FITS[goods].test(word) && (goods !== 'cafe' || !/ĐẶC SẢN/.test(word)) : !shelves.some((fits) => fits.test(word))))
  const pool = own.length > 0 ? own : goods ? NAMES[goods] : words
  return pool[n % pool.length]!
}
/** Goods that stand at the very front of a shop. */
const IN_FRONT = new Set<Goods | null | undefined>(['fruit', 'flowers', 'sacks'])
/** To bump into. One can step half a metre into a shop, but not into its crates. */
export const rowBlocks = (houses: readonly Placed[]): Block[] => houses.flatMap(({ look: { w, d, goods }, at: [x, y, z], yaw, high }): Block[] => {
  const behind = (back: number, size: Block['size']): Block => ({ shape: 'box', position: [x - Math.sin(yaw) * back, y, z - Math.cos(yaw) * back], size, color: '#000000', hidden: true, rotation: [0, yaw, 0] })
  // The walls between two shops reach right up to the street.
  const between = [-1, 1].map((k): Block => ({ shape: 'box', position: [x + k * Math.cos(yaw) * (w / 2 - 0.1) - Math.sin(yaw) * 0.27, y, z - k * Math.sin(yaw) * (w / 2 - 0.1) - Math.cos(yaw) * 0.27], size: [0.24, high, 0.54], color: '#000000', hidden: true, rotation: [0, yaw, 0] }))
  return [...between, behind(d / 2 + 0.25, [w + 0.04, high, d - 0.5]), ...(IN_FRONT.has(goods) ? [behind(0.35, [w - 0.6, 0.9, 1])] : [])]
})
/** A place on the front of a house: metres to its right as seen from the street, up, and out. */
export const before = ({ at: [x, y, z], yaw }: Pick<Placed, 'at' | 'yaw'>, aside: number, up: number, out: number): Vec3 => [x + Math.cos(yaw) * aside + Math.sin(yaw) * out, y + up, z - Math.sin(yaw) * aside + Math.cos(yaw) * out]

// ——— On the pavement ———

/** Cast iron post with a lantern, 4 m high. */
export const oldLamp = ([x, y, z]: Vec3): BufferGeometry[] => [turned([[0.2, 0], [0.2, 0.14], [0.13, 0.22], [0.1, 0.75], [0.12, 0.8], [0.06, 0.95], [0.045, 3.3], [0.09, 3.38], [0.04, 3.45], [0.03, 3.62]], IRON, { at: [x, y, z] }, 12), frustum(0.18, 0.18, 0.34, 0.34, 0.46, '#ffe2b0', { at: [x, y + 3.6, z], surface: 'lamp' }), frustum(0.42, 0.42, 0.06, 0.06, 0.2, IRON, { at: [x, y + 4.06, z] }), ball(0.045, IRON, { at: [x, y + 4.3, z] }, 7)]
/** Pavement tables of a tea seller: a low table with glasses, a pot in its basket, plastic stools. */
export const teaStall = (at: Vec3, turn = 0): BufferGeometry[] => move([
  box(0.95, 0.04, 0.6, '#9a7148', { at: [0, 0.42, 0], surface: 'planks' }), ...[-1, 1].flatMap((a) => [-1, 1].map((b) => rod(0.022, 0.022, 0.42, '#6a4426', { at: [a * 0.42, 0.21, b * 0.25] }, 5))),
  turned([[0.13, 0], [0.16, 0.22], [0.14, 0.24], [0, 0.26]], '#b98a4a', { at: [-0.3, 0.44, 0], surface: 'planks' }, 14), ball(0.09, '#5a3a2a', { at: [-0.3, 0.72, 0] }, 9), ...range(6, (i) => rod(0.028, 0.024, 0.085, i % 2 ? '#b8873a' : '#d5dcd8', { at: [0.02 + (i % 3) * 0.1, 0.48, i < 3 ? 0.1 : -0.06] }, 9)),
  ...range(3, (i) => turned([[0.055, 0], [0.065, 0.16], [0.065, 0.17], [0.03, 0.19]], ['#e8dcc0', '#c9d8d0', '#e0c89a'][i]!, { at: [0.28 + (i - 1) * 0.13, 0.44, -0.2] }, 10)), ...[[-0.2, 0.62], [0.3, 0.7], [0.75, 0.1], [-0.75, 0.25], [0.35, -0.65]].map(([x, z], i) => frustum(0.3, 0.3, 0.24, 0.24, 0.27, ['#c23a2c', '#2d63a8', '#2f7d55', '#c23a2c', '#e0a032'][i]!, { at: [x!, 0, z!] })),
], { at, turn: [0, turn, 0] })

const wheel = (r: number, at: Vec3, turn: Vec3 = [0, Math.PI / 2, 0]) => [ring(r, 0.022, '#1c1c1c', { at, turn }, 26), ...range(7, (i) => rod(0.004, 0.004, r * 1.95, '#a8adb0', { at, turn: [(i / 7) * Math.PI, 0, 0] }, 4)), rod(0.03, 0.03, 0.09, '#8a8f92', { at, turn: [0, 0, Math.PI / 2] }, 8)]
/** A bicycle that points to -z, leaning on its stand. */
export const bicycle = (color = '#2c4a3a'): BufferGeometry[] => [
  ...wheel(0.33, [0, 0.35, -0.52]), ...wheel(0.33, [0, 0.35, 0.52]), beam([0, 0.35, 0.52], [0, 0.36, 0.06], 0.03, color), beam([0, 0.36, 0.06], [0, 0.86, 0.2], 0.035, color), beam([0, 0.36, 0.06], [0, 0.82, -0.36], 0.04, color), beam([0, 0.78, 0.17], [0, 0.82, -0.36], 0.035, color), beam([0, 0.35, 0.52], [0, 0.78, 0.17], 0.025, color), beam([0, 0.35, -0.52], [0, 0.98, -0.32], 0.035, color),
  beam([-0.27, 1.0, -0.22], [0.27, 1.0, -0.22], 0.028, '#a8adb0'), soft(0.16, 0.07, 0.26, '#2a1c14', { at: [0, 0.92, 0.22] }), box(0.2, 0.02, 0.4, '#8a8f92', { at: [0, 0.74, 0.55] }), rod(0.012, 0.012, 0.4, '#8a8f92', { at: [0.12, 0.18, 0.3], turn: [0, 0, 0.35] }, 5),
]
/** Seller's bicycle with two wide baskets of flowers over the rear wheel. */
export const flowerBike = (at: Vec3, turn: number, seed: number): BufferGeometry[] => move([
  ...bicycle(), ...[-1, 1].flatMap((side) => [turned([[0.22, 0], [0.34, 0.24], [0.36, 0.26], [0.3, 0.24], [0.2, 0.03]], '#b98a4a', { at: [side * 0.38, 0.5, 0.5], surface: 'planks' }, 16), ball(0.32, '#4d8a34', { at: [side * 0.38, 0.82, 0.5], scale: [1, 0.6, 1], surface: 'leaves' }, 9)]),
  ...range(58, (i) => { const side = i % 2 ? 1 : -1, a = i * 2.4, out = 0.32 * Math.sqrt(chance(i + seed)); return ball(0.045 + chance(i) * 0.02, pick(['#d8433c', '#f2c33c', '#f0ead8', '#d97aa8', '#e8893a'], Math.floor(i / 12) + seed), { at: [side * 0.38 + Math.cos(a) * out, 0.98 + 0.12 * (1 - (out / 0.32) ** 2) + chance(i + 3) * 0.05, 0.5 + Math.sin(a) * out] }, 6) }),
], { at, turn: [0, turn, 0] })
/** The three-wheeled taxi: the passenger sits in front, under a hood. It points to -z. */
export const cyclo = (at: Vec3, turn: number, hood = '#a8322a'): BufferGeometry[] => move([
  ...wheel(0.36, [-0.48, 0.38, -0.55]), ...wheel(0.36, [0.48, 0.38, -0.55]), ...wheel(0.36, [0, 0.38, 1.0]), beam([0, 0.38, 1.0], [0, 0.5, -0.1], 0.05, IRON), beam([0, 0.5, 0.45], [0, 1.02, 0.62], 0.045, IRON), soft(0.17, 0.08, 0.28, '#2a1c14', { at: [0, 1.06, 0.64] }), beam([-0.45, 0.95, 0.08], [0.45, 0.95, 0.08], 0.04, '#a8adb0'),
  soft(0.78, 0.14, 0.62, hood, { at: [0, 0.58, -0.5] }), soft(0.78, 0.6, 0.12, hood, { at: [0, 0.88, -0.16], turn: [-0.16, 0, 0] }), ...[-1, 1].map((k) => soft(0.09, 0.3, 0.62, '#c9992f', { at: [k * 0.42, 0.74, -0.5] })), box(0.62, 0.04, 0.4, IRON, { at: [0, 0.24, -1.0], turn: [-0.2, 0, 0] }), beam([0, 0.5, -0.5], [0, 0.26, -0.95], 0.04, IRON),
  ...range(6, (i) => { const a = 0.35 + (i / 5) * 1.35; return box(0.86, 0.03, 0.34, hood, { at: [0, 0.92 + Math.sin(a) * 0.68, -0.14 - Math.cos(a) * 0.62 + 0.42], turn: [Math.PI / 2 - a + Math.PI / 2, 0, 0] }) }),
], { at, turn: [0, turn, 0] })
/** Posts with bundles of cables between them. */
export function cables(posts: readonly Vec3[], high = 7.4): BufferGeometry[] {
  return posts.flatMap(([x, y, z], i) => [rod(0.12, 0.17, high + 0.6, '#9a958a', { at: [x, y + (high + 0.6) / 2, z], surface: 'concrete' }, 8), box(0.1, 0.1, 1.1, '#6a6e70', { at: [x, y + high, z] }), box(0.34, 0.5, 0.26, '#b9bdbc', { at: [x + 0.2, y + high - 1.4, z] }), ...(posts[i + 1] ? range(5, (k) => { const [nx, ny, nz] = posts[i + 1]!, sag = 0.35 + chance(i * 7 + k) * 0.6; return range(6, (n) => { const at = (t: number): Vec3 => [x + (nx - x) * t, y + (ny - y) * t + high - 0.1 - k * 0.12 - sag * 4 * t * (1 - t), z + (nz - z) * t + (k - 2) * 0.08]; return beam(at(n / 6), at((n + 1) / 6), 0.022 + (k % 2) * 0.014, DARK) }) }).flat() : [])])
}
/** Rows of parked motorbikes, side by side along a line and turned by `yaw`. */
export const parkedAlong = (from: Vec3, to: Vec3, yaw: number, seed: number) => { const long = Math.hypot(to[0] - from[0], to[2] - from[2]), count = Math.max(Math.floor(long / 0.84), 1); return range(count, (i) => { const t = (i + 0.5) / count; return { at: [from[0] + (to[0] - from[0]) * t, from[1], from[2] + (to[2] - from[2]) * t] as Vec3, yaw: yaw + (chance(seed + i * 5) - 0.5) * 0.16, paint: pick(['#b23a35', '#24466a', '#e6e1d5', '#24282c', '#4f8272', '#7d1f2c'], seed + i * 3) } }) }

export interface Tower { at: Vec3; size: Vec3; turn: number; wall: string; tiled: boolean }
/** Blocks of houses around a town, as far as one can see. */
export function skyline({ from, to, y, count, seed, floors = [2, 6], keep = () => true, walls }: { from: number; to: number; y: number; count: number; seed: number; floors?: readonly [number, number]; keep?: (x: number, z: number) => boolean; walls: readonly string[] }): Tower[] {
  return range(count, (i): Tower => {
    const a = i * 2.39996 + seed, away = from + (to - from) * Math.sqrt(i / count), high = 3.3 * (floors[0] + Math.floor(chance(i * 3 + seed) ** 2.2 * (floors[1] - floors[0] + 1)))
    return { at: [Math.sin(a) * away, y, Math.cos(a) * away], size: [9 + chance(i + seed) * 15, high, 9 + chance(i + seed * 2) * 11], turn: Math.round(chance(i) * 2) * 0.03, wall: pick(walls, i * 3 + seed), tiled: chance(i + 77) < 0.55 && high < 17 }
  }).filter(({ at: [x, , z] }) => keep(x, z))
}
export const drawSkyline = (towers: readonly Tower[]): BufferGeometry[] => towers.flatMap(({ at: [x, y, z], size: [w, high, d], turn, wall, tiled }) => [box(w, high, d, wall, { at: [x, y + high / 2, z], turn: [0, turn, 0], surface: 'facade' }), tiled ? frustum(w + 0.5, d + 0.5, w * 0.7, 0.4, 2.6, '#9a5038', { at: [x, y + high, z], turn: [0, turn, 0], surface: 'roof' }) : box(w * 0.4, 2.2, d * 0.35, wall, { at: [x + 1, y + high + 1.1, z] })])
export const skylineBlocks = (towers: readonly Tower[]): Block[] => towers.map(({ at, size, turn }): Block => ({ shape: 'box', position: at, size, color: '#000000', hidden: true, rotation: [0, turn, 0] }))
