import type { BufferGeometry } from 'three'
import { ball, box, cone, move, rod, slab } from '@/shared/lib/mesh-kit'
import type { Vec3 } from '@/shared/lib/world'

const BRICK = '#ab765f', DEEP = '#8a5a48', DOOR = '#2b1a14', STONE = '#a99f8f'

/** Outline of the pointed arch over Chăm doors: straight sides, then a flame. */
const arch = (w: number, h: number): [number, number][] => [
  [-w / 2, 0], [w / 2, 0], [w / 2, h * 0.56], [w * 0.47, h * 0.66], [w * 0.33, h * 0.78], [w * 0.13, h * 0.89], [0, h], [-w * 0.13, h * 0.89], [-w * 0.33, h * 0.78], [-w * 0.47, h * 0.66], [-w / 2, h * 0.56],
]

/** Three steps outwards under every roof. */
const cornice = (width: number, y: number, size: number) => [0, 1, 2].map((i) => box(width + size * (i + 1) * 0.5, size * 0.55, width + size * (i + 1) * 0.5, i % 2 ? DEEP : BRICK, { at: [0, y + size * (i * 0.5 + 0.25), 0], surface: 'brick' }))

/** One of four sides, seen from outside: pilasters, and a false door in the middle. */
function side(width: number, height: number, front: boolean) {
  const out = -width / 2, w = width * 0.4, h = height * 0.72
  const parts = [-0.44, -0.29, 0.29, 0.44].map((share) => box(width * 0.075, height * 0.9, 0.4, BRICK, { at: [share * width, height * 0.47, out], surface: 'brick' }))
  if (front) {
    // The way in: a porch with its own gable
    parts.push(
      box(w, h * 0.62, width * 0.26, BRICK, { at: [0, h * 0.31, out - width * 0.12], surface: 'brick' }),
      slab(arch(w * 1.25, h * 1.12), width * 0.2, DEEP, { at: [0, 0, out - width * 0.1], surface: 'brick' }),
      slab(arch(w * 1.04, h * 0.92), 0.3, BRICK, { at: [0, 0, out - width * 0.24], surface: 'brick' }),
      slab(arch(w * 0.5, h * 0.62), 0.12, DOOR, { at: [0, 0, out - width * 0.24 - 0.17] }),
      ...[-1, 1].map((k) => rod(w * 0.07, w * 0.08, h * 0.5, STONE, { at: [k * w * 0.36, h * 0.25, out - width * 0.27] }, 8)),
    )
  } else {
    parts.push(
      slab(arch(w, h), 0.7, DEEP, { at: [0, 0, out], surface: 'brick' }), slab(arch(w * 0.72, h * 0.8), 1, BRICK, { at: [0, 0, out], surface: 'brick' }),
      slab(arch(w * 0.42, h * 0.6), 1.14, DEEP, { at: [0, 0, out], surface: 'brick' }),
    )
  }
  return parts
}

/** A Chăm brick tower with its door to the sea in the east: body, three shrinking floors with corner turrets, and a point. */
export function chamTower([x, y, z]: Vec3, width: number, height: number): BufferGeometry[] {
  const body = height * 0.5, w = width * 0.9, parts = [
    box(width * 1.1, 1, width * 1.1, STONE, { at: [0, -0.1, 0], surface: 'plaster' }), box(width, 0.7, width, DEEP, { at: [0, 0.6, 0], surface: 'brick' }),
    box(w, body, w, BRICK, { at: [0, body / 2, 0], surface: 'brick' }), ...cornice(w, body, width * 0.07),
  ]
  for (let k = 0; k < 4; k++) parts.push(...move(side(w, body, k === 0), { turn: [0, (k * Math.PI) / 2, 0] }))

  let base = body + width * 0.1, wide = w
  for (const [i, share] of [0.19, 0.145, 0.1].entries()) {
    const h = height * share, inner = wide * 0.76
    parts.push(box(inner, h, inner, BRICK, { at: [0, base + h / 2, 0], surface: 'brick' }), ...cornice(inner, base + h - inner * 0.03, inner * 0.07))
    for (let k = 0; k < 4; k++) {
      const turret = wide * 0.13, corner = wide * 0.45
      parts.push(...move([
        box(turret, h * 0.42, turret, DEEP, { at: [corner, base + h * 0.21, corner], surface: 'brick' }), cone(turret * 0.72, h * 0.42, BRICK, { at: [corner, base + h * 0.62, corner], turn: [0, Math.PI / 4, 0], surface: 'brick' }, 4),
        slab(arch(inner * 0.42, h * 0.86), 0.5 - i * 0.1, DEEP, { at: [0, base, -inner / 2], surface: 'brick' }), slab(arch(inner * 0.22, h * 0.55), 0.62 - i * 0.1, DOOR, { at: [0, base, -inner / 2] }),
      ], { turn: [0, (k * Math.PI) / 2, 0] }))
    }
    base += h + inner * 0.075
    wide = inner
  }
  const left = Math.max(height - base, wide * 0.5)
  parts.push(rod(wide * 0.2, wide * 0.42, left * 0.55, BRICK, { at: [0, base + left * 0.27, 0], surface: 'brick' }, 8), ball(wide * 0.2, STONE, { at: [0, base + left * 0.6, 0], scale: [1, left * 0.42 / (wide * 0.2) , 1] }, 10))
  return move(parts, { at: [x, y, z] })
}

/** The mandapa at the foot of the hill: tall and short octagonal columns whose roof is long gone. */
export const MANDAPA = { x: -357, z: 21, tall: 3.2, short: 1.9 }
export const mandapaColumns = (ground: (x: number, z: number) => number) => {
  const columns: { at: Vec3; height: number; diameter: number }[] = []
  for (let i = 0; i < 5; i++) for (const row of [-1, 1]) columns.push({ at: [MANDAPA.x + (i - 2) * 3.1, ground(MANDAPA.x + (i - 2) * 3.1, MANDAPA.z + row * 2.2), MANDAPA.z + row * 2.2], height: MANDAPA.tall, diameter: 1.05 })
  for (let i = 0; i < 6; i++) for (const row of [-1, 1]) columns.push({ at: [MANDAPA.x + (i - 2.5) * 3.1, ground(MANDAPA.x + (i - 2.5) * 3.1, MANDAPA.z + row * 4.4), MANDAPA.z + row * 4.4], height: MANDAPA.short, diameter: 0.75 })
  return columns
}
export const mandapa = (columns: ReturnType<typeof mandapaColumns>) => columns.flatMap(({ at: [x, y, z], height, diameter }) => [
  rod(diameter / 2, diameter / 2, height, BRICK, { at: [x, y + height / 2, z], surface: 'brick' }, 8), rod(diameter * 0.62, diameter * 0.55, 0.3, DEEP, { at: [x, y + height, z], surface: 'brick' }, 8), rod(diameter * 0.6, diameter * 0.7, 0.35, DEEP, { at: [x, y + 0.15, z], surface: 'brick' }, 8),
])
