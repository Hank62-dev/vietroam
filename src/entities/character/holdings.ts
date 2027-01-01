import { BufferAttribute, Mesh, MeshStandardMaterial, type BufferGeometry } from 'three'
import { ball, box, capsule, cone, loft, merge, ring, rod, soft, turned } from '@/shared/lib/mesh-kit'

/** Things for the hands. Food and drinks stand on their grip and point up; tools have their grip at the origin and reach along -z. */
export type Holding = 'banh-mi' | 'nuoc-suoi' | 'ca-phe' | 'dua' | 'nuoc-ep' | 'cuoc' | 'riu' | 'bat-lua' | 'paddle' | 'oar' | 'ban-do' | 'rod' | 'seedling' | 'can' | 'parcel' | 'mallet' | 'lantern' | 'cloth' | 'gourds' | 'tubes' | 'hammer' | 'bulbs' | 'jug' | Umbrella
export type Umbrella = 'du-den' | 'du-xanh' | 'du-do' | 'du-vang'

const WOOD = '#9a6a3c', IRON = '#6d757a', EDGE = '#d6dcdf', AHEAD = Math.PI / 2
const handle = (long: number, thick: number) => rod(thick, thick * 0.92, long, WOOD, { at: [0, 0, 0.08 - long / 2], turn: [AHEAD, 0, 0] }, 10)
/** Length from the grip to the working end. */
export const TOOL_REACH = { cuoc: 1.16, riu: 0.8, paddle: 1.25, rod: 2.9 }

/** An open umbrella over its grip: eight ribs, and cloth that hangs a little between them. */
function umbrella(cloth: string, edge: string) {
  const RIBS = 8, spread = 0.56, at = (i: number, r: number): [number, number, number] => { const a = (i / (RIBS * 2)) * Math.PI * 2, slack = i % 2 ? 0.93 : 1; return [Math.cos(a) * r * slack, 0.98 - 0.24 * (r / spread) ** 2 - (i % 2 ? 0.012 : 0), Math.sin(a) * r * slack] }
  const rings = [0.001, 0.2, 0.4, 0.5, spread].map((r) => Array.from({ length: RIBS * 2 }, (_, i) => at(i, r)))
  return [
    loft([...rings, ...rings.toReversed().map((ring_) => ring_.map(([x, y, z]): [number, number, number] => [x, y - 0.006, z]))], cloth),
    ...Array.from({ length: RIBS }, (_, i) => { const [x, y, z] = at(i * 2, spread), long = Math.hypot(x, z, 0.74 - 0.96); return rod(0.0025, 0.0025, long, '#c9cdd0', { at: [x / 2, (y + 0.95) / 2 - 0.012, z / 2], turn: [Math.PI / 2 - Math.atan2(y - 0.95, Math.hypot(x, z)), Math.atan2(x, z), 0] }, 4) }),
    rod(0.007, 0.007, 1.06, '#aab0b4', { at: [0, 0.5, 0] }, 8), rod(0.014, 0.016, 0.15, edge, { at: [0, 0, 0] }, 10), rod(0.004, 0.007, 0.05, '#aab0b4', { at: [0, 1.0, 0] }, 6),
  ]
}

const SHAPES: Record<Holding, () => ReturnType<typeof box>[]> = {
  'banh-mi': () => [capsule(0.036, 0.15, '#cf8a3c', { scale: [1, 1, 0.8], at: [0, 0.02, 0.006] }), capsule(0.031, 0.15, '#5c983c', { at: [0, 0.022, -0.016], scale: [1, 1, 0.5] }), capsule(0.033, 0.15, '#e2ad62', { at: [0, 0.02, -0.03], scale: [1, 1, 0.5] }), soft(0.082, 0.1, 0.085, '#e9e4d6', { at: [0, -0.05, -0.008] })],
  'nuoc-suoi': () => [turned([[0, -0.09], [0.031, -0.088], [0.033, -0.02], [0.033, 0.05], [0.026, 0.078], [0.013, 0.1], [0.013, 0.112]], '#a9d6e6'), rod(0.0335, 0.0335, 0.055, '#2f7fae', { at: [0, 0.005, 0] }, 20), rod(0.015, 0.015, 0.018, '#1f5f92', { at: [0, 0.12, 0] }, 14)],
  'ca-phe': () => [turned([[0, -0.06], [0.029, -0.06], [0.039, 0.045], [0, 0.045]], '#5a3318', { fade: '#3a1d0c' }), turned([[0.0295, -0.061], [0.0405, 0.066], [0.0385, 0.066]], '#dfe8e8'), rod(0.0035, 0.0035, 0.16, '#c7402c', { at: [0.008, 0.055, 0.012], turn: [0.16, 0, -0.1] }, 6), box(0.02, 0.02, 0.02, '#e9dccb', { at: [-0.01, 0.045, 0.006], turn: [0.3, 0.4, 0.2] })],
  'dua': () => [ball(0.082, '#6f9c3b', { scale: [1, 0.96, 1] }, 18), rod(0.034, 0.05, 0.03, '#efe6c8', { at: [0, 0.075, 0] }, 14), rod(0.004, 0.004, 0.15, '#e6632f', { at: [0.006, 0.13, 0.02], turn: [0.35, 0, 0] }, 6)],
  'nuoc-ep': () => [turned([[0, -0.055], [0.027, -0.055], [0.037, 0.05], [0, 0.05]], '#e8277d'), turned([[0.0275, -0.056], [0.0385, 0.066], [0.0365, 0.066]], '#e6f0f0'), rod(0.0035, 0.0035, 0.15, '#f5f5f0', { at: [0.008, 0.055, 0.012], turn: [0.16, 0, -0.1] }, 6), ring(0.018, 0.006, '#a9cf55', { at: [-0.03, 0.07, 0], turn: [0, 0.5, 0] }, 14)],
  // The blade of a hoe stands across its handle.
  'cuoc': () => [handle(1.25, 0.017), rod(0.028, 0.028, 0.075, IRON, { at: [0, 0, -1.14] }, 12), soft(0.17, 0.24, 0.012, IRON, { at: [0, -0.13, -1.11], turn: [-0.32, 0, 0] }), box(0.17, 0.02, 0.007, EDGE, { at: [0, -0.25, -1.068], turn: [-0.32, 0, 0] })],
  'riu': () => [handle(0.9, 0.018), soft(0.03, 0.16, 0.075, IRON, { at: [0, -0.035, -0.77] }), box(0.016, 0.06, 0.12, IRON, { at: [0, -0.13, -0.77] }), box(0.007, 0.022, 0.14, EDGE, { at: [0, -0.166, -0.77] })],
  'bat-lua': () => [soft(0.024, 0.062, 0.012, '#d8392b', {}), box(0.022, 0.014, 0.011, '#c9d0d3', { at: [0, 0.036, 0] })],
  // An old paper map, still bent where it was folded, with the country in ink
  'ban-do': () => [...Array.from({ length: 4 }, (_, i) => box(0.12, 0.36, 0.0015, i % 2 ? '#dcc594' : '#e6d3a6', { at: [(i - 1.5) * 0.118, 0, i % 2 ? 0.006 : -0.006], turn: [0, i % 2 ? 0.13 : -0.13, 0] })), soft(0.05, 0.13, 0.004, '#a8834a', { at: [-0.02, 0.07, 0.008], turn: [0, 0, 0.35] }), soft(0.035, 0.12, 0.004, '#a8834a', { at: [0.03, -0.03, 0.008], turn: [0, 0, 0.15] }), box(0.02, 0.02, 0.005, '#b3201a', { at: [0.05, -0.05, 0.009] })],
  // Bamboo, thinner and thinner, with a small reel under the grip
  'rod': () => [rod(0.013, 0.017, 0.5, '#5a3a20', { at: [0, 0, 0.02], turn: [AHEAD, 0, 0] }, 10), rod(0.0085, 0.013, 1.1, '#b58a45', { at: [0, 0, -0.78], turn: [-AHEAD, 0, 0] }, 9), rod(0.0035, 0.0085, 1.6, '#c79d55', { at: [0, 0, -2.12], turn: [-AHEAD, 0, 0] }, 8), ...[-0.4, -0.9, -1.45, -2.05].map((z) => ring(0.0135, 0.003, '#6d3b22', { at: [0, 0, z] }, 12)), ring(0.032, 0.012, IRON, { at: [0, -0.045, -0.1], turn: [0, AHEAD, 0] }, 16), rod(0.005, 0.005, 0.07, EDGE, { at: [0.035, -0.045, -0.1], turn: [0, 0, AHEAD] }, 6)],
  // A few young plants with their roots in mud
  'seedling': () => [ball(0.03, '#5a4430', { scale: [1, 0.8, 1] }, 9), ...Array.from({ length: 7 }, (_, i) => cone(0.006, 0.26 + (i % 3) * 0.04, i % 2 ? '#6fae3a' : '#8cc452', { at: [Math.cos(i * 2.4) * 0.018, 0.14, Math.sin(i * 2.4) * 0.018], turn: [Math.sin(i * 2.4) * 0.16, 0, -Math.cos(i * 2.4) * 0.16] }, 4))],
  // A watering can hangs from its grip and pours along -z
  'can': () => [turned([[0, -0.3], [0.1, -0.3], [0.105, -0.12], [0.085, -0.1], [0, -0.1]], '#4f8a6a'), rod(0.012, 0.02, 0.26, '#4f8a6a', { at: [0, -0.13, -0.2], turn: [-1.0, 0, 0] }, 10), rod(0.045, 0.018, 0.035, '#437a5c', { at: [0, -0.055, -0.32], turn: [-1.0, 0, 0] }, 14), ring(0.085, 0.009, '#3d6f54', { at: [0, -0.1, 0], turn: [0, AHEAD, 0] }, 16, Math.PI)],
  'parcel': () => [box(0.34, 0.22, 0.25, '#b98d5a', { at: [0, 0.11, 0] }), box(0.05, 0.226, 0.254, '#8a2f24', { at: [0, 0.11, 0] }), box(0.344, 0.226, 0.03, '#8a2f24', { at: [0, 0.11, 0] })],
  // Both hang from their upper edge.
  'lantern': () => [turned([[0.02, 0.36], [0.13, 0.3], [0.22, 0.17], [0.22, 0.09], [0.13, -0.05], [0.03, -0.1]], '#d9382c', { at: [0, -0.42, 0] }, 14), rod(0.07, 0.07, 0.03, WOOD, { at: [0, -0.08, 0] }, 10), rod(0.05, 0.05, 0.025, WOOD, { at: [0, -0.51, 0] }, 10), rod(0.004, 0.012, 0.2, '#c23a2c', { at: [0, -0.62, 0] }, 6), ring(0.05, 0.004, WOOD, { at: [0, -0.02, 0] }, 12, Math.PI)],
  'cloth': () => Array.from({ length: 5 }, (_, i) => box(0.13, 0.9, 0.018, '#2c3f73', { at: [(i - 2) * 0.12, -0.45, (i % 2) * 0.03], turn: [0, i % 2 ? 0.2 : -0.2, 0] })),
  'gourds': () => [rod(0.005, 0.005, 0.34, '#d8d0b8', { at: [0, -0.16, 0] }, 4), ball(0.13, '#c8752c', { at: [0, -0.4, 0], scale: [1, 0.72, 1] }, 12), rod(0.012, 0.018, 0.06, '#6a6a3a', { at: [0, -0.29, 0] }, 6), ball(0.075, '#d39a34', { at: [0.13, -0.32, 0], scale: [1, 1.35, 1] }, 9), ...Array.from({ length: 5 }, (_, i) => cone(0.02, 0.13, '#6a8f48', { at: [0.13 + Math.cos(i * 1.26) * 0.025, -0.18, Math.sin(i * 1.26) * 0.025] }, 4))],
  // Two tubes of bamboo on a string
  'tubes': () => [rod(0.004, 0.004, 0.2, '#c9b27a', { at: [0, -0.1, 0] }, 4), ...[-1, 1].map((k) => rod(0.048, 0.048, 0.5, k > 0 ? '#8fa04a' : '#a3ad58', { at: [k * 0.05, -0.42, 0], turn: [0, 0, k * 0.1] }, 10))],
  'bulbs': () => [rod(0.004, 0.004, 0.2, '#2a2a2a', { at: [0, -0.1, 0] }, 4), rod(0.022, 0.03, 0.06, '#d8d4c8', { at: [0, -0.22, 0] }, 9), ball(0.07, '#f0dcae', { at: [0, -0.31, 0], scale: [1, 1.15, 1] }, 14)],
  'hammer': () => [handle(0.5, 0.015), box(0.055, 0.15, 0.055, IRON, { at: [0, -0.02, -0.4] }), box(0.05, 0.012, 0.05, EDGE, { at: [0, -0.1, -0.4] })],
  // A pail of zinc, tipped the way a watering can is
  'jug': () => [turned([[0, -0.32], [0.09, -0.32], [0.125, -0.1], [0.115, -0.1], [0.085, -0.3], [0, -0.3]], '#a9b2b6'), rod(0.11, 0.11, 0.01, '#a8551c', { at: [0, -0.16, 0] }, 18), ring(0.12, 0.006, '#7a8388', { at: [0, -0.1, 0], turn: [0, 0, 0] }, 18, Math.PI)],
  'mallet': () => [rod(0.011, 0.013, 0.3, WOOD, { at: [0, 0, -0.1], turn: [AHEAD, 0, 0] }, 9), ball(0.042, '#e6d9bf', { at: [0, 0, -0.27] }, 12)],
  // A long one that lies on the side of the boat
  'oar': () => [handle(2.5, 0.019), soft(0.13, 0.02, 0.6, '#b98450', { at: [0, 0, -2.65] })],
  'du-den': () => umbrella('#23272d', '#5a3a20'), 'du-xanh': () => umbrella('#2f6f8f', '#2a2a2a'), 'du-do': () => umbrella('#a8322c', '#5a3a20'), 'du-vang': () => umbrella('#d9a83a', '#7a4a28'),
  'paddle': () => [handle(1.0, 0.016), soft(0.17, 0.02, 0.42, '#b98450', { at: [0, 0, -1.08] })],
}

/** A walking stick on the side of the backpack, seen from the feet of a man who looks towards +z. It is painted like the rest of the gear. */
let staff: BufferGeometry | undefined
export function staffOnPack() {
  if (staff) return staff
  staff = merge([rod(0.013, 0.016, 1.15, '#6e4a2c', { turn: [0.05, 0, 0.1] }, 9), soft(0.034, 0.045, 0.1, '#5a3a20', { at: [-0.058, 0.585, 0.055] }), ring(0.03, 0.004, '#c9a46a', { at: [-0.045, 0.45, 0.03], turn: [0.3, 0, 0] }, 12)]).translate(-0.245, 1.22, -0.2)
  const count = staff.getAttribute('position').count, kinds = new Float32Array(count * 2)
  for (let i = 0; i < count; i++) kinds.set([0.6, 1], i * 2)
  if (!staff.hasAttribute('uv')) staff.setAttribute('uv', new BufferAttribute(new Float32Array(count * 2), 2))
  return staff.setAttribute('uv1', new BufferAttribute(kinds, 2))
}

let skin: MeshStandardMaterial | undefined
const kept = new Map<Holding, ReturnType<typeof merge>>()
export function createHolding(kind: Holding) {
  if (!kept.has(kind)) kept.set(kind, merge(SHAPES[kind]()))
  const mesh = new Mesh(kept.get(kind)!, (skin ??= new MeshStandardMaterial({ vertexColors: true, roughness: 0.45 })))
  mesh.castShadow = mesh.receiveShadow = true
  return mesh
}
