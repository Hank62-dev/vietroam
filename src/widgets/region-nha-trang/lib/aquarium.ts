import type { Block, Vec3 } from '@/shared/lib/world'
import { TOWN } from './terrain'

// The aquarium behind the museum hall. Its own axes start in the middle of the wall between the two: x along it, z away from the sea, y from the floor.

export const AQUARIUM = {
  at: [390, TOWN + 0.2, 91] as Vec3, wide: 44, deep: 33.5, high: 8.7,
  /** The dark room one enters first. Behind its far wall is the water. */
  gallery: { deep: 11, high: 6 },
  /** A half circle through the water, from one end of that wall to the other. */
  tunnel: { radius: 12, half: 1.55, wall: 0.95, high: 3 },
  /** Window onto the water, and the round tank in the middle of the room. */
  pane: { wide: 16, low: 0.55, high: 4.7 }, drum: { z: 5.4, radius: 1.9, low: 0.7, high: 5 },
  /** Oval windows in the side walls: place along the wall, height, half axes. */
  ovals: [{ z: 3.1, y: 1.75, a: 1.25, b: 0.95 }, { z: 7.5, y: 1.8, a: 1, b: 1.25 }], niche: 1.5,
}
const { at: [X, Y, Z], wide, deep, high, gallery, tunnel, drum, niche } = AQUARIUM

/** Place on the middle line of the tunnel; `share` runs from 0 to 1, `out` to the outer side. */
export const alongTunnel = (share: number, out = 0): [x: number, z: number, angle: number] => { const angle = share * Math.PI, r = tunnel.radius + out; return [Math.cos(angle) * r, gallery.deep + Math.sin(angle) * r, angle] }
/** Metres from the middle of the tunnel, for things that grow or swim around it. */
export const fromTunnel = (x: number, z: number) => Math.abs(Math.hypot(x, z - gallery.deep) - tunnel.radius)

const solid = (x: number, y: number, z: number, w: number, h: number, d: number, turn = 0): Block => ({ shape: 'box', position: [X + x, Y + y, Z + z], size: [w, h, d], color: '#223344', hidden: true, ...(turn && { rotation: [0, turn, 0] }) })
const STEPS = 22
export const AQUARIUM_BLOCKS: Block[] = [
  solid(0, -0.7, deep / 2, wide, 0.7, deep), solid(0, high, deep / 2, wide + 1, 0.5, deep + 1), solid(0, 0, deep, wide, high, 0.5), ...[-1, 1].map((side) => solid((side * wide) / 2, 0, deep / 2, 0.5, high, deep)),
  // Side walls of the room, and the wall with the big window: only the mouths of the tunnel are open
  ...[-1, 1].map((side) => solid(side * (wide / 2 - niche / 2), 0, gallery.deep / 2, niche, gallery.high, gallery.deep)), solid(0, gallery.high, gallery.deep / 2, wide, 0.4, gallery.deep),
  solid(0, 0, gallery.deep + 0.2, (tunnel.radius - tunnel.half) * 2, gallery.high, 0.5), ...[-1, 1].map((side) => solid(side * (wide / 2 + tunnel.radius + tunnel.half) / 2, 0, gallery.deep + 0.2, wide / 2 - tunnel.radius - tunnel.half, gallery.high, 0.5)),
  { shape: 'cylinder', position: [X, Y, Z + drum.z], size: [drum.radius * 2 + 0.5, gallery.high, drum.radius * 2 + 0.5], color: '#223344', hidden: true },
  ...Array.from({ length: STEPS }, (_, i) => (i + 0.5) / STEPS).flatMap((share) => [-1, 1].map((side) => { const [x, z, angle] = alongTunnel(share, side * (tunnel.half + 0.25)); return solid(x, 0, z, 0.5, tunnel.high, ((tunnel.radius + 2.2) * Math.PI) / STEPS + 0.1, -angle) })),
  ...Array.from({ length: STEPS }, (_, i) => (i + 0.5) / STEPS).map((share) => { const [x, z, angle] = alongTunnel(share); return solid(x, tunnel.high, z, 4, 0.3, 2.2, -angle) }),
]

/** 0 outside, 1 a few steps behind the entrance: how far the eye has got used to the dark. */
export const darkness = (x: number, z: number) => (Math.abs(x - X) < wide / 2 && z < Z + deep ? Math.min(Math.max((z - Z + 1.5) / 3.5, 0), 1) : 0)

/** One fish on an oval way through the water. */
export interface Swimmer { x: number; z: number; a: number; b: number; y: number; /** Turns per second in radians; negative runs the other way around. */ pace: number; phase: number; size: number }
export type Species = 'sardine' | 'butterfly' | 'banner' | 'tang' | 'damsel' | 'clown' | 'grouper' | 'shark' | 'ray' | 'turtle'

const wild = (i: number) => { const s = Math.sin(i * 91.7 + 4.1) * 43758.5453; return s - Math.floor(s) }
const many = (count: number, make: (i: number, r: (k: number) => number) => Swimmer) => Array.from({ length: count }, (_, i) => make(i, (k) => wild(i * 13 + k)))
/** Speed is given in metres per second. */
const swim = (x: number, z: number, a: number, b: number, y: number, speed: number, phase: number, size: number): Swimmer => ({ x, z, a, b, y, pace: speed / ((Math.abs(a) + Math.abs(b)) / 2), phase, size })
const WATER = gallery.deep + 10.8
/** The bay inside the half circle, the free water above the tunnel, and the corners behind it. */
const FISH: Record<Species, Swimmer[]> = {
  sardine: [
    ...many(170, (_, r) => swim(0, drum.z, 0.5 + r(1) * 0.95, 0.5 + r(1) * 0.95, 1.8 + r(2) ** 0.6 * 2.8, 0.55 + r(3) * 0.12, r(4) * 6.3, 0.8 + r(5) * 0.3)),
    ...many(240, (_, r) => swim(r(1) * 3 - 1.5, WATER, 13 + r(2) * 4, 5.6 + r(3) * 3, 4.6 + r(4) * 2.2, 1.5, r(5) * 1.9 + r(6) * 0.4, 1.1 + r(7) * 0.3)),
  ],
  butterfly: [...many(13, (_, r) => swim(r(1) - 0.5, 16, 5.6 + r(2), 2.3 + r(3) * 0.8, 1.9 + r(4) * 1.7, 0.5, r(5) * 0.95, 0.9 + r(6) * 0.3)), ...many(9, (_, r) => swim(0, WATER, 17 + r(2), 8.4 + r(3), 3.8 + r(4), 0.5, 2.6 + r(5) * 0.5, 1 + r(6) * 0.2))],
  banner: [...many(9, (_, r) => swim(0, 15.6, 6.4 + r(2) * 0.8, 2.6 + r(3) * 0.6, 1.5 + r(4) * 1.4, -0.45, r(5) * 0.7 + 1, 0.9 + r(6) * 0.25)), ...many(6, (_, r) => swim(-18.4, 28.4, 1.6 + r(1), 1.8 + r(2), 1.9 + r(3) * 1.5, 0.35, r(4) * 1.4, 1))],
  tang: [...many(10, (_, r) => swim(18.3, 28.3, 1.4 + r(1) * 1.2, 1.6 + r(2) * 1.4, 1.4 + r(3) * 2, 0.45, r(4) * 6.3, 0.9 + r(5) * 0.2)), ...many(8, (_, r) => swim(0, 15, 4 + r(1) * 2.6, 1.6 + r(2) * 1.4, 1.2 + r(3), 0.5, r(4) * 6.3, 0.85)), ...reef(3, 0.75)],
  damsel: [...many(46, (_, r) => swim((r(1) - 0.5) * 9, 14.4 + r(2) * 2, 0.7 + r(3) * 1.2, 0.5 + r(4) * 0.8, 1 + r(5) * 1.3, 0.35, r(6) * 6.3, 0.8 + r(7) * 0.4)), ...many(30, (i, r) => swim((i % 2 ? 1 : -1) * (17.6 + r(1) * 1.5), 27 + r(2) * 3, 0.7 + r(3), 0.6 + r(4), 1.2 + r(5) * 1.6, 0.35, r(6) * 6.3, 0.9)), ...reef(5, 0.8)],
  clown: reef(4, 0.75),
  grouper: many(4, (i, r) => swim(0, WATER, 15 + r(1) * 2, 7 + r(2) * 1.6, 3.9 + r(3) * 0.8, 0.55, i * 1.7, 0.85 + r(4) * 0.4)),
  shark: many(3, (i) => swim(0, WATER, 15.6 + i, 7.8 + i * 0.5, 4.9 + i * 0.6, i === 1 ? -1.15 : 1.05, i * 2.3, 0.9 + i * 0.12)),
  ray: many(3, (i) => swim(i - 1, WATER, 12 + i * 2, 6.2 + i, 4.2 + i * 0.7, 0.8, i * 2.1 + 0.9, 0.85 + i * 0.15)),
  turtle: many(1, () => swim(0, WATER, 13.5, 7.2, 4.4, -0.55, 0.6, 1)),
}
/** A few in each oval window. */
function reef(count: number, size: number): Swimmer[] {
  return [-1, 1].flatMap((side) => AQUARIUM.ovals.flatMap((oval, k) => many(count, (_, r) => swim(side * (wide / 2 - 0.85), oval.z + (r(1 + k) - 0.5) * 0.5, 0.22 + r(2 + k) * 0.14, 0.5 + r(3 + k) * 0.4, oval.y - 0.5 + r(4 + k * side), 0.18, r(5 + k) * 6.3, size))))
}
export const SCHOOLS = Object.entries(FISH) as [Species, Swimmer[]][]
