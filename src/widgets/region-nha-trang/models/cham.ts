import { blob, move, rod, slab, turned } from '@/shared/lib/mesh-kit'
import type { Vec3 } from '@/shared/lib/world'
import { brick, BRICK, DEEP, PALE } from '@/shared/nature/models/cham'

const STONE = '#9c9585', BRONZE = '#4c5a4e'

/** Bronze urn with three feet and two ears. */
const urn = (at: Vec3) => move([
  rod(0.62, 0.68, 0.24, STONE, { at: [0, 0.12, 0], surface: 'concrete' }, 20), ...[0, 1, 2].map((i) => rod(0.09, 0.07, 0.5, BRONZE, { at: [Math.cos(i * 2.09 + 0.5) * 0.3, 0.48, Math.sin(i * 2.09 + 0.5) * 0.3] }, 8)),
  turned([[0.05, 0.66], [0.34, 0.7], [0.47, 0.9], [0.47, 1.12], [0.4, 1.26], [0.46, 1.34], [0.46, 1.4], [0.38, 1.4], [0.36, 1.2]], BRONZE, {}, 24), rod(0.38, 0.38, 0.05, '#b9ab8e', { at: [0, 1.28, 0] }, 20),
  ...[-1, 1].map((side) => slab([[-0.09, 0], [0.09, 0], [0.12, 0.3], [0.06, 0.34], [-0.06, 0.34], [-0.12, 0.3]], 0.07, BRONZE, { at: [side * 0.45, 1.34, 0], turn: [0, Math.PI / 2, side * -0.15] })), ...[-0.08, 0.02, 0.1].map((px, i) => rod(0.008, 0.008, 0.34, '#a8402c', { at: [px, 1.44, i * 0.05 - 0.05] }, 4)),
], { at })

/** A trained tree in a glazed pot. */
const bonsai = (at: Vec3, i: number) => move([
  turned([[0.3, 0], [0.36, 0.05], [0.46, 0.36], [0.52, 0.42], [0.46, 0.44]], i % 3 ? '#8c3a26' : '#2f5f73', {}, 16), rod(0.44, 0.44, 0.04, '#3a2c1c', { at: [0, 0.4, 0] }, 14),
  rod(0.05, 0.1, 0.62, '#6b543c', { at: [0.04, 0.7, 0], turn: [0, 0, -0.22], surface: 'bark' }, 7), rod(0.035, 0.05, 0.5, '#6b543c', { at: [0.02, 1.16, 0], turn: [0, 0, 0.35], surface: 'bark' }, 6),
  ...([[0.32, 0.95, 0.06, 0.26], [-0.3, 1.18, -0.05, 0.25], [0.12, 1.32, 0.18, 0.22], [-0.05, 1.55, 0, 0.26]] as const).map(([x, y, z, r], k) => blob(r, k % 2 ? '#48733a' : '#3b6432', { at: [x, y, z], scale: [1.25, 0.6, 1.15], surface: 'leaves' }, 2)),
], { at, turn: [0, i * 1.9, 0] })

/** Things in the yard. Places are from the middle of the hill; `YARD` is also what layout.ts makes solid. */
export const YARD = { urn: [-1, -13.4] as const, pots: [[-5.4, -11.2], [3.2, -11.2], [-7.4, -4.6], [7.4, -5], [15.9, -1], [6.4, 7.6], [-7, 6], [-14.6, 5.6], [-7.6, 14.2], [13.6, 9.2], [-12.4, -8.4]] as const }
export const yard = (put: (x: number, z: number) => Vec3) => [...urn(put(...YARD.urn)), ...YARD.pots.flatMap(([x, z], i) => bonsai(put(x, z), i))]

/** The mandapa at the foot of the hill: tall and short octagonal columns whose roof is long gone. */
export const MANDAPA = { x: -357, z: 21, tall: 3.2, short: 1.9 }
export const mandapaColumns = (ground: (x: number, z: number) => number) => {
  const columns: { at: Vec3; height: number; diameter: number }[] = []
  for (let i = 0; i < 5; i++) for (const row of [-1, 1]) columns.push({ at: [MANDAPA.x + (i - 2) * 3.1, ground(MANDAPA.x + (i - 2) * 3.1, MANDAPA.z + row * 2.2), MANDAPA.z + row * 2.2], height: MANDAPA.tall, diameter: 1.05 })
  for (let i = 0; i < 6; i++) for (const row of [-1, 1]) columns.push({ at: [MANDAPA.x + (i - 2.5) * 3.1, ground(MANDAPA.x + (i - 2.5) * 3.1, MANDAPA.z + row * 4.4), MANDAPA.z + row * 4.4], height: MANDAPA.short, diameter: 0.75 })
  return columns
}
export const mandapa = (columns: ReturnType<typeof mandapaColumns>) => columns.flatMap(({ at: [x, y, z], height, diameter }) => [
  rod(diameter / 2, diameter / 2, height, BRICK, { at: [x, y + height / 2, z], ...brick }, 8), rod(diameter * 0.62, diameter * 0.55, 0.3, DEEP, { at: [x, y + height, z], ...brick }, 8), rod(diameter * 0.6, diameter * 0.7, 0.35, DEEP, { at: [x, y + 0.15, z], ...brick }, 8),
  ...[0.3, 0.5].map((up) => rod(diameter * 0.53, diameter * 0.53, 0.07, PALE, { at: [x, y + height - up, z], ...brick }, 8)),
])
