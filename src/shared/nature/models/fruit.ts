import type { BufferGeometry } from 'three'
import { ball, box, move } from '@/shared/lib/mesh-kit'
import type { Vec3 } from '@/shared/lib/world'

/** What lies on a market stall: how thick each one is, how long for its thickness, and the colours from unripe to ripe. */
const KINDS: { size: number; long: number; inks: [string, string, string] }[] = [
  { size: 0.058, long: 1, inks: ['#d9822a', '#e08e30', '#cf7424'] }, // oranges
  { size: 0.06, long: 1.45, inks: ['#d9a83a', '#cdb04a', '#e0b04c'] }, // mangoes
  { size: 0.05, long: 1.1, inks: ['#a8322c', '#b8402f', '#93302a'] }, // rambutans
  { size: 0.064, long: 1, inks: ['#7f9a4a', '#8da556', '#728c40'] }, // guavas
  { size: 0.068, long: 1.3, inks: ['#b83a63', '#c24a6e', '#a8325a'] }, // dragon fruit
  { size: 0.056, long: 0.95, inks: ['#6a3a4a', '#5c3040', '#744456'] }, // star apples
]
const chance = (n: number) => { const wave = Math.sin(n * 127.1 + 11.7) * 43758.5453; return wave - Math.floor(wave) }

/** A shallow wooden crate heaped with one kind of fruit, leaning towards those who pass by: they stand at -z. */
export function crate(w: number, d: number, at: Vec3, seed: number, lean = 0.2): BufferGeometry[] {
  const { size, long, inks } = KINDS[Math.abs(seed) % KINDS.length]!, across = Math.max(2, Math.floor((w - 0.08) / (size * 2.05))), deep = Math.max(2, Math.floor((d - 0.08) / (size * 2.05 * long)))
  const parts = [
    box(w, 0.02, d, '#9a7850', { at: [0, 0.01, 0], surface: 'planks' }), ...[-1, 1].flatMap((side) => [box(w, 0.1, 0.018, '#a98658', { at: [0, 0.05, (side * d) / 2], surface: 'planks' }), box(0.018, 0.1, d, '#a98658', { at: [(side * w) / 2, 0.05, 0], surface: 'planks' })]),
  ]
  // The second layer lies in the hollows of the first, and leaves its edge free.
  for (const layer of [0, 1]) for (let i = 0; i < across - layer; i++) for (let k = 0; k < deep - layer; k++) {
    const n = i * 7 + k * 13 + layer * 101 + seed * 31
    if (layer && chance(n) < 0.3) continue
    const x = (i - (across - layer - 1) / 2) * size * 2.05, z = (k - (deep - layer - 1) / 2) * size * 2.05 * long
    parts.push(ball(size * (0.92 + chance(n + 1) * 0.12), inks[Math.floor(chance(n + 2) * 3)]!, { at: [x + (chance(n + 3) - 0.5) * 0.012, 0.05 + size * 0.7 + layer * size * 1.4, z], scale: [1, 0.96, long], turn: [0, (chance(n + 4) - 0.5) * 0.5, 0] }, 7))
  }
  return move(parts, { at, turn: [-lean, 0, 0] })
}
/** Crates side by side over the length `long`, each with another fruit. */
export function crates(long: number, d: number, [x, y, z]: Vec3, seed: number, lean?: number): BufferGeometry[] {
  const n = Math.max(1, Math.round(long / 0.58)), w = long / n
  return Array.from({ length: n }, (_, i) => crate(w - 0.03, d, [x - long / 2 + w * (i + 0.5), y, z], seed + i, lean)).flat()
}
