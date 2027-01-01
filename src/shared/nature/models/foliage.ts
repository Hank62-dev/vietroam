import { BufferAttribute, BufferGeometry, CatmullRomCurve3, TubeGeometry, Vector3 } from 'three'
import { ball, merge, piece, rod } from '@/shared/lib/mesh-kit'
import type { Vec3 } from '@/shared/lib/world'

// Trees and hedges out of photographed twigs: see scripts/assets/foliage.py. Wood is made of coloured pieces, leaves of cards.

/** Left, top, width and height on the sheet, in pixels. */
const CARDS = { broad: [0, 0, 512, 512], bougainvillea: [512, 0, 512, 512], hedge: [1024, 0, 512, 512], frangipani: [1536, 0, 512, 512], palm: [0, 512, 2048, 512], grass: [0, 1024, 1024, 512], creeper: [1024, 1024, 1024, 512], pine: [0, 1536, 512, 512], /** One bundle of needles, the top of the same picture. */ tuft: [130, 1596, 240, 200], cherry: [512, 1536, 512, 512], hydrangea: [1024, 1536, 512, 512], hyacinth: [1536, 1536, 512, 512] } as const
type Card = keyof typeof CARDS
const uvOf = (card: Card) => { const [left, top, width, height] = CARDS[card], edge = 3; return { u0: (left + edge) / 2048, u1: (left + width - edge) / 2048, v0: 1 - (top + height - edge) / 2048, v1: 1 - (top + edge) / 2048 } }

/** The same numbers every time. */
function dice(seed: number) {
  let state = seed * 7919 + 17
  return (from = 0, to = 1) => { state = (state * 16807) % 2147483647; return from + (state / 2147483647) * (to - from) }
}

const PLAIN: Vec3 = [1, 1, 1], /** Turns green leaves into white petals. */ BLOSSOM: Vec3 = [9, 4.6, 14], /** … and into yellow ones, and the heart of the flower. */ GOLD: Vec3 = [10.5, 4.1, 0.6], HEART: Vec3 = [6.4, 1.7, 0.4]
/** A green place without holes on the sheet. */
const GREEN = [364 / 2048, 1 - 311 / 2048] as const
function sheets() {
  const positions: number[] = [], normals: number[] = [], uvs: number[] = [], colours: number[] = [], sways: number[] = [], index: number[] = [], flats: number[] = []
  const point = (p: Vector3, n: Vector3, u: number, v: number, shade: number, sway: number, warm = 0, [r, g, b] = PLAIN) => {
    positions.push(p.x, p.y, p.z); normals.push(n.x, n.y, n.z); uvs.push(u, v); colours.push(shade * (1 + warm) * r, shade * g, shade * (1 - warm) * b); sways.push(sway)
    return positions.length / 3 - 1
  }
  return {
    point, index,
    /** A flat card. `right` and `up` are half its width and height; its light comes from where `round` points away from. */
    card(name: Card, at: Vector3, right: Vector3, up: Vector3, round: Vector3 | null, shade: number, sway: number, warm = 0, tint = PLAIN) {
      const { u0, u1, v0, v1 } = uvOf(name), flat = right.clone().cross(up).normalize(), corners: number[] = []
      for (const [a, b] of [[-1, -1], [1, -1], [1, 1], [-1, 1]] as const) {
        const p = at.clone().addScaledVector(right, a).addScaledVector(up, b), n = round ? p.clone().sub(round).normalize().lerp(flat, 0.25).normalize() : flat
        corners.push(point(p, n, a < 0 ? u0 : u1, b < 0 ? v0 : v1, shade, sway, warm, tint))
      }
      const [a, b, c, d] = corners as [number, number, number, number]
      flats.push(a)
      index.push(a, b, c, a, c, d)
    },
    /** Every second card, larger: from afar, and in the shadow, nobody can tell. Only for plants that are nothing but cards. */
    thin(from: number): Plant['far'] {
      if (flats.length < 12 || index.length !== flats.length * 6) return undefined
      const few = sheets(), corner = new Vector3(), normal = new Vector3(), GROWN = 1.36
      for (const [k, first] of flats.entries()) {
        if (k % 2) continue
        const middle = new Vector3(), made: number[] = []
        for (let i = 0; i < 4; i++) middle.add(corner.fromArray(positions, (first + i) * 3).multiplyScalar(0.25))
        for (let i = first; i < first + 4; i++) made.push(few.point(corner.fromArray(positions, i * 3).sub(middle).multiplyScalar(GROWN).add(middle), normal.fromArray(normals, i * 3), uvs[i * 2]!, uvs[i * 2 + 1]!, 1, sways[i]!, 0, [colours[i * 3]!, colours[i * 3 + 1]!, colours[i * 3 + 2]!]))
        const [a, b, c, d] = made as [number, number, number, number]
        few.index.push(a, b, c, a, c, d)
      }
      return { leaves: few.build(), from }
    },
    build() {
      const geometry = new BufferGeometry()
      for (const [name, list, size] of [['position', positions, 3], ['normal', normals, 3], ['uv', uvs, 2], ['color', colours, 3], ['sway', sways, 1]] as const) geometry.setAttribute(name, new BufferAttribute(new Float32Array(list), size))
      geometry.setIndex(index)
      return geometry
    },
  }
}
export interface Plant { wood: BufferGeometry | null; leaves: BufferGeometry; /** The same with fewer leaves, for when it is that many metres away. */ far?: { leaves: BufferGeometry; from: number } }

/** A round limb from one place to another. */
function limb(from: Vector3, to: Vector3, thick: number, thin: number, color: string, sides = 8) {
  const way = to.clone().sub(from), long = way.length(), turn: Vec3 = [Math.atan2(way.z, way.y), 0, -Math.atan2(way.x, Math.hypot(way.y, way.z))]
  return rod(thin, thick, long, color, { at: from.clone().add(to).multiplyScalar(0.5).toArray() as Vec3, turn, surface: 'bark' }, sides)
}

const UP = new Vector3(0, 1, 0)
/** Two directions across `out`, turned by `angle`. */
function across(out: Vector3, angle: number, size: number): [Vector3, Vector3] {
  const a = new Vector3().crossVectors(Math.abs(out.y) > 0.95 ? new Vector3(1, 0, 0) : UP, out).normalize(), b = new Vector3().crossVectors(out, a)
  return [a.clone().multiplyScalar(Math.cos(angle)).addScaledVector(b, Math.sin(angle)).multiplyScalar(size), b.clone().multiplyScalar(Math.cos(angle)).addScaledVector(a, -Math.sin(angle)).multiplyScalar(size)]
}

/** A broad tree for shade, 6.5 m high: limbs that end in clouds of twigs. */
export function shadeTree(seed: number): Plant {
  const next = dice(seed), cards = sheets(), wood: BufferGeometry[] = [], fork = new Vector3(next(-0.12, 0.12), 2.3, next(-0.12, 0.12)), middle = new Vector3(0, 4.1, 0)
  wood.push(limb(new Vector3(0, -0.2, 0), fork, 0.24, 0.17, '#8d7d6b'))
  const clouds = Array.from({ length: 10 }, (_, i) => {
    const top = i > 6, angle = top ? (i - 7) * 2.1 + next() : (i / 7) * Math.PI * 2 + next(-0.25, 0.25), out = top ? next(0.4, 0.9) : next(1.5, 2.1)
    return { at: new Vector3(Math.cos(angle) * out, top ? next(5.1, 5.6) : next(3.7, 4.5), Math.sin(angle) * out), size: top ? next(0.95, 1.15) : next(0.95, 1.25) }
  })
  for (const { at, size } of clouds) {
    const elbow = fork.clone().lerp(at, 0.55).add(new Vector3(0, -0.15, 0))
    wood.push(limb(fork, elbow, 0.12, 0.075, '#8d7d6b'), limb(elbow, at, 0.075, 0.025, '#8d7d6b'))
    for (let k = 0; k < 19; k++) {
      const high = 1 - (2 * (k + 0.5)) / 19, angle = k * 2.399 + next(), flat = Math.sqrt(1 - high * high), out = new Vector3(Math.cos(angle) * flat, high, Math.sin(angle) * flat)
      const place = at.clone().addScaledVector(out, size * next(0.55, 0.85)), tilt = out.clone().add(new Vector3(next(-0.6, 0.6), next(0, 0.7), next(-0.6, 0.6))).normalize(), [right, up] = across(tilt, next(0, 6.3), next(0.62, 0.85))
      const deep = Math.min(place.distanceTo(middle) / 2.9, 1)
      cards.card('broad', place, right, up, middle, 0.45 + 0.6 * deep * (0.75 + 0.25 * high), 0.05 + 0.04 * deep, next(-0.05, 0.09))
    }
  }
  return { wood: merge(wood), leaves: cards.build(), far: cards.thin(45) }
}

/** Frangipani, as in every temple yard: bare forks that end in wheels of leaves with white flowers. */
export function frangipani(seed: number): Plant {
  const next = dice(seed), cards = sheets(), wood: BufferGeometry[] = [], fork = new Vector3(next(-0.1, 0.1), 1.25, next(-0.1, 0.1)), middle = new Vector3(0, 2.4, 0)
  wood.push(limb(new Vector3(0, -0.2, 0), fork, 0.17, 0.12, '#a9a093'))
  for (let i = 0; i < 6; i++) {
    const angle = (i / 6) * Math.PI * 2 + next(-0.3, 0.3), elbow = fork.clone().add(new Vector3(Math.cos(angle) * 0.6, next(0.6, 0.95), Math.sin(angle) * 0.6))
    wood.push(limb(fork, elbow, 0.1, 0.065, '#a9a093'))
    for (let k = 0; k < 3; k++) {
      const turn = angle + (k - 1) * 0.75, tip = elbow.clone().add(new Vector3(Math.cos(turn) * next(0.4, 0.7), next(0.45, 0.95), Math.sin(turn) * next(0.4, 0.7))), out = tip.clone().sub(elbow).normalize().lerp(UP, 0.4).normalize()
      wood.push(limb(elbow, tip, 0.06, 0.035, '#a9a093'))
      for (const [lower, size, shade] of [[0, 0.48, 1], [0.13, 0.52, 0.72]] as const) { const [right, up] = across(out, next(0, 6.3), size); cards.card('frangipani', tip.clone().addScaledVector(out, 0.06 - lower), right, up, middle, shade, 0.05) }
      for (let s = 0; s < 3; s++) { const side = turn + s * 2.1, lean = out.clone().add(new Vector3(Math.cos(side), 0.2, Math.sin(side))).normalize(), [right, up] = across(lean, next(0, 6.3), 0.4); cards.card('frangipani', tip.clone().addScaledVector(lean, 0.12), right, up, middle, 0.8, 0.05) }
    }
  }
  return { wood: merge(wood), leaves: cards.build() }
}

interface Feather { angle: number; long: number; rise: number; bend: number; twist: number; wide: number; steps: number }
/** One feathered leaf that starts at a point, goes up and out, and bends down under its own weight. */
function feather(cards: ReturnType<typeof sheets>, from: Vector3, { angle, long, rise, bend, twist, wide, steps }: Feather, shade: (t: number) => number, warm: number) {
  const { u0, u1, v0, v1 } = uvOf('palm'), flat = new Vector3(Math.cos(angle), 0, Math.sin(angle)), side = new Vector3(-flat.z, 0, flat.x), at = from.clone().addScaledVector(flat, long * 0.025), rows: number[][] = []
  for (let s = 0; s <= steps; s++) {
    const t = s / steps, pitch = rise - bend * t * t * 0.9 - bend * t * 0.25, ahead = flat.clone().multiplyScalar(Math.cos(pitch)).addScaledVector(UP, Math.sin(pitch)), top = new Vector3().crossVectors(side, ahead).multiplyScalar(-1)
    if (s) at.addScaledVector(ahead, long / steps)
    const roll = twist * t, across_ = side.clone().multiplyScalar(Math.cos(roll)).addScaledVector(top, Math.sin(roll)), above = top.clone().multiplyScalar(Math.cos(roll)).addScaledVector(side, -Math.sin(roll)), row: number[] = []
    for (const k of [-1, 0, 1]) {
      // Leaflets hang down on both sides of the rib, more so towards the tip.
      const drop = Math.abs(k) * (0.38 + 0.35 * t), place = at.clone().addScaledVector(across_, k * wide * Math.sqrt(1 - drop * drop)).addScaledVector(above, -wide * drop), normal = above.clone().addScaledVector(across_, k * 0.45).lerp(UP, 0.25).normalize()
      row.push(cards.point(place, normal, u0 + (u1 - u0) * t, k < 0 ? v0 : k > 0 ? v1 : (v0 + v1) / 2, shade(t), (0.02 + 0.17 * t * t) * Math.min(long / 3, 1), warm))
    }
    rows.push(row)
  }
  for (let s = 0; s < steps; s++) for (const k of [0, 1]) { const a = rows[s]![k]!, b = rows[s]![k + 1]!, c = rows[s + 1]![k + 1]!, d = rows[s + 1]![k]!; cards.index.push(a, d, c, a, c, b) }
}

/** A fern as wide as it is high above the ground: about 1.4 m across. */
export function fern(seed: number): Plant {
  const next = dice(seed), cards = sheets(), COUNT = 13
  for (let i = 0; i < COUNT; i++) { const inner = i < 4; feather(cards, new Vector3(0, 0.02, 0), { angle: i * 2.39996 + next(-0.2, 0.2), long: next(0.75, 1), rise: inner ? next(1.15, 1.35) : next(0.6, 0.95), bend: next(1, 1.5), twist: next(-0.3, 0.3), wide: 0.15, steps: 5 }, (t) => 0.55 + 0.6 * t, inner ? 0.12 : 0) }
  return { wood: null, leaves: cards.build() }
}

/** A round bush, one unit in radius, with flowers all over it if it is `blooming`. */
export function bush(seed: number, blooming = false, blossom: 'bougainvillea' | 'hydrangea' = 'bougainvillea'): Plant {
  const next = dice(seed), cards = sheets(), middle = new Vector3(0, -0.1, 0), COUNT = 34
  for (let k = 0; k < COUNT; k++) {
    const high = 1 - k / COUNT, angle = k * 2.399, flat = Math.sqrt(1 - high * high), out = new Vector3(Math.cos(angle) * flat, high, Math.sin(angle) * flat), flower = blooming && k % 3 === 0
    const [right, up] = across(out.clone().add(new Vector3(next(-0.4, 0.4), next(0, 0.4), next(-0.4, 0.4))).normalize(), next(0, 6.3), flower ? next(0.26, 0.36) : next(0.4, 0.55))
    cards.card(flower ? blossom : blooming ? 'hedge' : 'broad', out.multiplyScalar(flower ? 0.86 : next(0.6, 0.78)), right, up, middle, (0.45 + 0.5 * high) * next(0.88, 1.12), 0.015)
  }
  return { wood: null, leaves: cards.build(), far: cards.thin(20) }
}

/** A pine of the highlands, 13 m high: a bare, reddish trunk that is not quite straight, and tufts of long needles at the ends of crooked limbs. */
export function pineTree(seed: number): Plant {
  const next = dice(seed), cards = sheets(), few = sheets(), wood: BufferGeometry[] = [], TALL = 12.4, lean = next(-0.5, 0.5), sway = next(-0.4, 0.4)
  const trunk = (t: number) => new Vector3(lean * t * t + 0.12 * Math.sin(t * 7 + seed), TALL * t - 0.3, sway * t * t + 0.12 * Math.cos(t * 6 + seed)), middle = new Vector3(lean * 0.6, 8.4, sway * 0.6)
  for (let i = 0; i < 6; i++) wood.push(limb(trunk(i / 6), trunk((i + 1) / 6), 0.25 * (1 - i / 7.4), 0.25 * (1 - (i + 1) / 7.4), i < 3 ? '#7a5a48' : '#8d6048'))
  const COUNT = 22
  for (let i = 0; i < COUNT; i++) {
    const t = i / (COUNT - 1), up = 0.5 + 0.49 * t, from = trunk(up), angle = i * 2.399 + next(-0.4, 0.4), long = (0.5 + 2.7 * (1 - t) ** 0.75) * next(0.7, 1.15) * (i < 4 ? 0.8 : 1), tip = from.clone().add(new Vector3(Math.cos(angle) * long, long * next(0.12, 0.42) + 0.15, Math.sin(angle) * long)), elbow = from.clone().lerp(tip, 0.5).add(new Vector3(0, -0.12, 0))
    if (t < 0.92) wood.push(limb(from, elbow, 0.055 * (1.3 - t), 0.04 * (1.3 - t), '#7d5a47', 4), limb(elbow, tip, 0.04 * (1.3 - t), 0.014, '#7d5a47', 3))
    for (let k = 0; k < 9; k++) {
      const whole = k % 3 === 0, out = new Vector3(Math.cos(angle + next(-1.5, 1.5)), next(0.1, 1.2), Math.sin(angle + next(-1.5, 1.5))).normalize(), at = (k < 3 ? elbow.clone().lerp(tip, 0.6) : tip.clone()).addScaledVector(out, next(0.1, 0.5)), size = whole ? next(0.5, 0.68) : next(0.34, 0.5), side = new Vector3().crossVectors(out, new Vector3(next(-1, 1), next(-0.4, 0.4), next(-1, 1))).normalize()
      cards.card(whole ? 'pine' : 'tuft', at, side.multiplyScalar(size), out.clone().multiplyScalar(size), middle, (0.62 + 0.55 * Math.min(at.distanceTo(middle) / 4.4, 1)) * next(0.88, 1.12), 0.05, next(-0.03, 0.08))
      if (whole) few.card('pine', at, side.multiplyScalar(1.45), out.clone().multiplyScalar(size * 1.45), middle, 0.62 + 0.5 * Math.min(at.distanceTo(middle) / 4.4, 1), 0.05)
    }
  }
  return { wood: merge(wood), leaves: cards.build(), far: { leaves: few.build(), from: 60 } }
}
/** Pines too far away for limbs, one unit in radius. */
export function pineCrown(seed: number) {
  const next = dice(seed), cards = sheets(), middle = new Vector3(0, 0.4, 0), COUNT = 20
  for (let k = 0; k < COUNT; k++) {
    const high = k / (COUNT - 1), angle = k * 2.399, flat = 0.62 * (1 - high) ** 0.7 + 0.04, out = new Vector3(Math.cos(angle), 0.55 + high, Math.sin(angle)).normalize(), side = new Vector3().crossVectors(out, new Vector3(next(-1, 1), 0.2, next(-1, 1))).normalize(), size = 0.5 - 0.16 * high
    cards.card('pine', new Vector3(Math.cos(angle) * flat, -0.15 + 2 * high, Math.sin(angle) * flat), side.multiplyScalar(size), out.multiplyScalar(size), middle, 0.6 + 0.5 * high, 0.02)
  }
  return cards.build()
}

/** Prunus cerasoides, the “mai anh đào” of Đà Lạt, 5 m high: bare dark limbs that open like a vase, full of pink. */
export function cherryTree(seed: number): Plant {
  const next = dice(seed), cards = sheets(), wood: BufferGeometry[] = [], fork = new Vector3(next(-0.1, 0.1), 1.35, next(-0.1, 0.1)), middle = new Vector3(0, 2.6, 0)
  wood.push(limb(new Vector3(0, -0.2, 0), fork, 0.17, 0.13, '#5c463f'))
  for (let i = 0; i < 9; i++) {
    const inner = i > 5, angle = i * 2.399 + next(-0.3, 0.3), reach = inner ? next(0.4, 0.8) : next(1.4, 2), tip = new Vector3(Math.cos(angle) * reach, inner ? next(4.3, 4.9) : next(3.2, 4.1), Math.sin(angle) * reach), elbow = fork.clone().lerp(tip, 0.5).add(new Vector3(Math.cos(angle) * 0.2, -0.1, Math.sin(angle) * 0.2))
    wood.push(limb(fork, elbow, 0.085, 0.055, '#5c463f'), limb(elbow, tip, 0.055, 0.018, '#5c463f'))
    for (let k = 0; k < 13; k++) {
      const along = 0.25 + 0.8 * (k / 12), spread = 0.24 + 0.3 * along, at = elbow.clone().lerp(tip, along).add(new Vector3(next(-spread, spread), next(-spread, spread) * 0.8, next(-spread, spread))), out = at.clone().sub(middle).normalize().add(new Vector3(next(-0.7, 0.7), next(-0.2, 0.7), next(-0.7, 0.7))).normalize(), [right, up] = across(out, next(0, 6.3), next(0.38, 0.55))
      cards.card('cherry', at, right, up, middle, (0.72 + 0.4 * Math.min(at.distanceTo(middle) / 2.4, 1)) * next(0.9, 1.1), 0.03)
    }
  }
  return { wood: merge(wood), leaves: cards.build(), far: cards.thin(45) }
}

/** A coffee shrub, 2 m high: tiers of branches that reach out flat, with white blossom strung along them if it is `blooming`. */
export function coffeeBush(seed: number, blooming = false): Plant {
  const next = dice(seed), cards = sheets(), middle = new Vector3(0, 0.3, 0)
  for (let k = 0; k < 26; k++) {
    const high = k / 25, angle = k * 2.399 + next(-0.2, 0.2), reach = 0.74 * (1 - high ** 2.4) ** 0.6 * (0.84 + 0.16 * Math.min(high * 4, 1)) + 0.06, at = new Vector3(Math.cos(angle) * reach, 0.42 + high * 1.12, Math.sin(angle) * reach)
    const out = new Vector3(Math.cos(angle) * 0.7, 0.75, Math.sin(angle) * 0.7).normalize(), [right, up] = across(out, next(0, 6.3), next(0.4, 0.52))
    cards.card('broad', at, right, up, middle, (0.3 + 0.26 * high) * next(0.85, 1.1), 0.015)
    if (blooming && k < 23) { const [r, u] = across(out.clone().add(new Vector3(next(-0.3, 0.3), 0.2, next(-0.3, 0.3))).normalize(), next(0, 6.3), next(0.075, 0.12)); cards.card('broad', at.clone().addScaledVector(out, 0.1).add(new Vector3(next(-0.12, 0.12), 0.05, next(-0.12, 0.12))), r, u, middle, 1, 0.015, 0, BLOSSOM) }
  }
  return { wood: null, leaves: cards.build(), far: cards.thin(24) }
}

/** A thicket of Tithonia, the “dã quỳ” that turns the highlands yellow in November: about one unit in radius and height, with flowers on long stalks that look up and to the sun. */
export function sunflowerBush(seed: number, flowers = 13): Plant {
  return { ...thicket(seed, flowers), far: { leaves: thicket(seed, 0).leaves, from: 24 } }
}
function thicket(seed: number, flowers: number): Plant {
  const next = dice(seed), cards = sheets(), middle = new Vector3(0, -0.2, 0), COUNT = 17, HAZE = 15
  for (let k = 0; k < COUNT; k++) {
    const high = 1 - k / COUNT, angle = k * 2.399, flat = Math.sqrt(1 - high * high), out = new Vector3(Math.cos(angle) * flat, high * 0.92, Math.sin(angle) * flat)
    const [right, up] = across(out.clone().add(new Vector3(next(-0.4, 0.4), next(0, 0.5), next(-0.4, 0.4))).normalize(), next(0, 6.3), next(0.42, 0.58))
    cards.card('broad', out.multiplyScalar(next(0.56, 0.74)), right, up, middle, (0.42 + 0.46 * high) * next(0.88, 1.12), 0.02, 0.05)
  }
  // From far away the whole thicket is yellow: patches of petals behind the flowers that can be counted.
  for (let k = 0; k < HAZE; k++) {
    const high = 1 - (k + 0.3) / (HAZE * 1.08), angle = k * 2.399 + 2.2, flat = Math.sqrt(1 - high * high), out = new Vector3(Math.cos(angle) * flat, high * 0.96, Math.sin(angle) * flat)
    const [right, up] = across(out.clone().add(new Vector3(next(-0.3, 0.3), next(0, 0.4), next(-0.3, 0.3))).normalize(), next(0, 6.3), next(0.28, 0.4))
    cards.card('hedge', out.multiplyScalar(next(0.82, 0.96)), right, up, middle, (0.62 + 0.3 * high) * next(0.9, 1.1), 0.03, 0, GOLD)
  }
  for (let k = 0; k < flowers; k++) {
    const high = 1 - (k + 0.4) / (flowers * 1.25), angle = k * 2.399 + 1, flat = Math.sqrt(1 - high * high), out = new Vector3(Math.cos(angle) * flat, high, Math.sin(angle) * flat), at = out.clone().multiplyScalar(next(0.9, 1.08)), face = out.clone().add(new Vector3(next(-0.2, 0.2), next(0.2, 0.7), next(-0.2, 0.2))).normalize()
    const size = next(0.12, 0.165), [a, b] = across(face, next(0, 6.3), 1), shade = next(0.92, 1.12), PETALS = 9, sway = 0.035
    const put = (turn: number, far: number, lift: number, light: number, tint: Vec3) => cards.point(at.clone().addScaledVector(a, Math.cos(turn) * far).addScaledVector(b, Math.sin(turn) * far).addScaledVector(face, lift), face, ...GREEN, light * shade, sway, 0, tint)
    for (let i = 0; i < PETALS; i++) { const turn = (i / PETALS) * Math.PI * 2, root = put(turn, size * 0.2, 0, 0.72, GOLD), left = put(turn - 0.27, size * 0.68, 0.012, 0.95, GOLD), right = put(turn + 0.27, size * 0.68, 0.012, 0.95, GOLD), tip = put(turn, size, -0.012, 1.05, GOLD); cards.index.push(root, left, right, left, tip, right) }
    const heart = [0, 1, 2, 3, 4].map((i) => put(i * 1.257, size * 0.27, 0.014, 1, HEART)), top = put(0, 0, 0.03, 1.15, HEART)
    for (let i = 0; i < 5; i++) cards.index.push(heart[i]!, heart[(i + 1) % 5]!, top)
  }
  return { wood: null, leaves: cards.build() }
}

/** A stretch of a tea hedge along x, plucked flat again and again: `long` metres, waist-high, dark below and bright with young shoots on top. */
export function teaRow(seed: number, long = 4.4): Plant {
  const next = dice(seed), cards = sheets(), HIGH = 0.78, HALF = 0.56, count = Math.round(long * 7) + 8, middle = new Vector3()
  for (let i = 0; i < count; i++) {
    const x = ((i + next(0.1, 0.9)) / count - 0.5) * long, side = i % 3, aside = side === 0 ? next(-0.3, 0.3) : (side === 1 ? 1 : -1) * next(0.36, 0.46), out = side === 0 ? new Vector3(next(-0.25, 0.25), 1, next(-0.25, 0.25)).normalize() : new Vector3(next(-0.3, 0.3), next(0.3, 0.8), Math.sign(aside)).normalize()
    const [right, up] = across(out, next(0, 6.3), side ? next(0.3, 0.4) : next(0.3, 0.42))
    middle.set(x, -0.3, 0)
    cards.card('hedge', new Vector3(x, side ? next(0.3, 0.52) : HIGH + next(-0.05, 0.03), Math.min(Math.max(aside, -HALF), HALF)), right, up, middle, side ? next(0.36, 0.55) : next(0.86, 1.12), 0.006, side ? 0 : 0.06)
  }
  return { wood: null, leaves: cards.build(), far: cards.thin(26) }
}

/** Low leaves that cover the earth of a bed, about 1 m across. */
export function carpet(seed: number): Plant {
  const next = dice(seed), cards = sheets(), middle = new Vector3(0, -2, 0)
  for (let k = 0; k < 5; k++) { const lean = new Vector3(next(-0.4, 0.4), 1, next(-0.4, 0.4)).normalize(), [right, up] = across(lean, next(0, 6.3), next(0.3, 0.42)); cards.card('hedge', new Vector3(next(-0.35, 0.35), next(0.06, 0.16), next(-0.35, 0.35)), right, up, middle, next(0.5, 0.8), 0.01) }
  return { wood: null, leaves: cards.build(), far: cards.thin(20) }
}

/** Bougainvillea grown over an arch, `half` wide on each side and `high`, around z = 0. */
export function floweringArch(half: number, high: number, seed: number): Plant {
  const next = dice(seed), cards = sheets(), COUNT = 90, straight = high - half
  for (let k = 0; k < COUNT; k++) {
    const t = ((k + 0.5) / COUNT) * 2 - 1, long = straight + (half * Math.PI) / 2, way = Math.abs(t) * long, a = Math.min(way / half, Math.PI / 2), sign = Math.sign(t), x = sign * Math.sin(a) * half, y = straight + Math.cos(a) * half - Math.max(way - (half * Math.PI) / 2, 0)
    const out = new Vector3(sign * Math.sin(a), Math.cos(a), next(-1.3, 1.3)).normalize(), [right, up] = across(out, next(0, 6.3), next(0.2, 0.3)), at = new Vector3(x, y, 0).addScaledVector(out, 0.12)
    cards.card(k % 3 ? 'bougainvillea' : 'hedge', at, right, up, new Vector3(x * 0.6, y - 0.4, 0), next(0.75, 1.1), 0.02)
  }
  return { wood: null, leaves: cards.build() }
}

const CROWN = new Vector3(1.5, 7.6, 0)
/** A coconut palm: a leaning, ringed trunk, and feathers from upright young ones to old ones that hang. */
export function coconutPalm(): Plant {
  const next = dice(5), cards = sheets(), curve = new CatmullRomCurve3([new Vector3(-0.05, -0.3, 0), new Vector3(0.22, 2.4, 0), new Vector3(0.75, 5.1, 0), CROWN]), sides = 9, rows = 14
  const tube = new TubeGeometry(curve, rows, 0.15, sides), position = tube.getAttribute('position'), uv = tube.getAttribute('uv'), middle = new Vector3(), p = new Vector3()
  for (let i = 0; i < position.count; i++) {
    const row = Math.floor(i / (sides + 1)), t = row / rows
    curve.getPointAt(t, middle)
    p.fromBufferAttribute(position, i).sub(middle).multiplyScalar(1.45 * Math.exp(-t * 9) + 1 - 0.32 * t).add(middle)
    position.setXYZ(i, p.x, p.y, p.z)
    uv.setXY(i, uv.getY(i) * 0.95, t * 8)
  }
  const wood = [piece(tube, '#a39684', { surface: 'trunk' }), ball(0.24, '#7a6a45', { at: [CROWN.x, CROWN.y - 0.02, CROWN.z], scale: [1, 1.5, 1], surface: 'bark' }, 9)]
  for (let i = 0; i < 7; i++) { const angle = i * 0.95 + 0.4; wood.push(ball(0.12, i % 3 ? '#7c8a3c' : '#8a6a35', { at: [CROWN.x + Math.cos(angle) * 0.27, CROWN.y - 0.26 - (i % 2) * 0.12, CROWN.z + Math.sin(angle) * 0.27], scale: [1, 1.2, 1] }, 8)) }

  const COUNT = 24
  for (let i = 0; i < COUNT; i++) {
    const age = (i + 0.5) / COUNT, angle = i * 2.39996 + next(-0.15, 0.15), long = (2.7 + 1.5 * Math.sin(Math.min(age * 2.2, 1.57))) * next(0.92, 1.06), rise = 1.32 - age * 1.62, bend = 1.0 + age * 0.75 + next(-0.1, 0.25), twist = next(-0.35, 0.35), old = age > 0.93
    feather(cards, CROWN, { angle, long, rise, bend, twist, wide: 0.6, steps: 8 }, (t) => (old ? 0.75 : 0.8 + 0.35 * t) * (1.08 - 0.3 * age), old ? 0.6 : (1 - age) * 0.1)
  }
  return { wood: merge(wood), leaves: cards.build() }
}

/** A melaleuca that stands in water: a pale trunk that peels like paper, a few steep limbs, and thin leaves high up. About 9 m. */
export function melaleuca(seed: number): Plant {
  const next = dice(seed), cards = sheets(), wood: BufferGeometry[] = [], PAPER = '#d2c6ae', foot = new Vector3(0, -1.6, 0), fork = new Vector3(next(-0.3, 0.3), 4.2, next(-0.3, 0.3)), top = new Vector3(next(-0.6, 0.6), 8.6, next(-0.6, 0.6)), middle = new Vector3(0, 5.5, 0)
  wood.push(limb(foot, fork, 0.17, 0.11, PAPER, 6), limb(fork, top, 0.11, 0.03, PAPER, 5))
  for (let i = 0; i < 9; i++) {
    const high = i / 8, from = i < 7 ? fork.clone().lerp(top, high * 0.9) : foot.clone().lerp(fork, 0.72 + (i - 7) * 0.14), angle = i * 2.4 + next(-0.4, 0.4), out = next(0.7, 1.25) * (1.1 - high * 0.4), end = from.clone().add(new Vector3(Math.cos(angle) * out, next(0.9, 1.5), Math.sin(angle) * out))
    wood.push(limb(from, end, 0.045, 0.015, PAPER, 3))
    for (let k = 0; k < 7; k++) {
      const place = end.clone().add(new Vector3(next(-0.55, 0.55), next(-0.5, 0.7), next(-0.55, 0.55))), tilt = new Vector3(next(-0.8, 0.8), next(0.1, 0.9), next(-0.8, 0.8)).normalize(), [right, up] = across(tilt, next(0, 6.3), next(0.42, 0.62))
      cards.card('hedge', place, right, up, middle, next(0.55, 0.95) * (0.75 + 0.3 * high), 0.06, next(-0.02, 0.08))
    }
  }
  return { wood: merge(wood), leaves: cards.build(), far: cards.thin(40) }
}

/** A sugar palm: a straight dark trunk, and a ball of stiff fans. About 11 m high. `simple`: for those nobody gets close to. */
export function sugarPalm(seed: number, simple = false): Plant {
  const next = dice(seed), HIGH = 8.8, FANS = simple ? 15 : 27, BLADES = simple ? 7 : 15, SIDES = simple ? 5 : 11, HALF = simple ? 0.27 : 0.14, crown = new Vector3(0, HIGH, 0), fans: number[][][] = [], wood: BufferGeometry[] = [limb(new Vector3(0, -0.3, 0), new Vector3(0, 1.2, 0), 0.34, 0.24, '#5f564a', SIDES), limb(new Vector3(0, 1.1, 0), crown, 0.24, 0.19, '#6a6054', SIDES), ball(0.42, '#5a4a38', { at: [0, HIGH, 0], scale: [1, 1.3, 1], surface: 'bark' }, simple ? 5 : 9)]
  for (let i = 0; i < (simple ? 0 : 9); i++) { const a = i * 0.72, low = i % 2 ? 0.25 : 0.45; wood.push(ball(0.13, i % 3 ? '#2f2a2a' : '#4a3a2c', { at: [Math.cos(a) * 0.45, HIGH - low, Math.sin(a) * 0.45] }, 8)) }
  for (let i = 0; i < FANS; i++) {
    // From the young leaf that stands upright to the old one that hangs at the trunk
    const age = (i + 0.5) / FANS, pitch = 1.45 - age * 2.25, angle = i * 2.39996 + next(-0.2, 0.2), ahead = new Vector3(Math.cos(angle) * Math.cos(pitch), Math.sin(pitch), Math.sin(angle) * Math.cos(pitch)), long = next(0.95, 1.25), hub = crown.clone().addScaledVector(ahead, long), old = age > 0.9
    if (!simple) wood.push(limb(crown, hub, 0.035, 0.022, '#7f8a44', 4))
    const side = new Vector3(-Math.sin(angle), 0, Math.cos(angle)), flat = new Vector3().crossVectors(side, ahead), size = next(1.15, 1.4)
    for (let k = 0; k < BLADES; k++) {
      const turn = (k / (BLADES - 1) - 0.5) * 4.3, way = ahead.clone().multiplyScalar(Math.cos(turn)).addScaledVector(side, Math.sin(turn)), wide = new Vector3().crossVectors(way, flat).normalize(), tip = hub.clone().addScaledVector(way, size * (0.86 + 0.14 * Math.cos(turn))).addScaledVector(flat, 0.12).add(new Vector3(0, -0.14, 0)), mid = hub.clone().lerp(tip, 0.55)
      fans.push([hub.toArray(), mid.clone().addScaledVector(wide, HALF).addScaledVector(flat, -0.03).toArray(), tip.toArray(), mid.clone().addScaledVector(wide, -HALF).addScaledVector(flat, 0.03).toArray(), [old ? 1 : 0]])
    }
  }
  const sheet = (blades: number[][][], color: string) => { const geometry = new BufferGeometry().setAttribute('position', new BufferAttribute(new Float32Array(blades.flatMap(([a, b, c, d]) => [...a!, ...b!, ...c!, ...a!, ...c!, ...d!, /* and from below */ ...a!, ...c!, ...b!, ...a!, ...d!, ...c!])), 3)).setAttribute('uv', new BufferAttribute(new Float32Array(blades.length * 24), 2)); geometry.computeVertexNormals(); return piece(geometry, color, { surface: 'leaves' }) }
  return { wood: merge([...wood, sheet(fans.filter(([, , , , old]) => !old![0]), '#6f9440'), sheet(fans.filter(([, , , , old]) => old![0]), '#a08a4c')]), leaves: sheets().build() }
}

/** Water coconut: no trunk, only tall feathers that stand in the mud and lean outwards at the top. About 6 m high. */
export function nipaPalm(seed: number): Plant {
  const next = dice(seed), cards = sheets(), COUNT = 11
  for (let i = 0; i < COUNT; i++) {
    const age = i / COUNT, angle = i * 2.39996 + next(-0.2, 0.2), foot = new Vector3(Math.cos(angle) * 0.28, -0.3, Math.sin(angle) * 0.28)
    feather(cards, foot, { angle, long: next(5.2, 7) * (1 - age * 0.22), rise: 1.46 - age * 0.42, bend: 0.35 + age * 0.55 + next(0, 0.2), twist: next(-0.4, 0.4), wide: 0.62, steps: 7 }, (t) => 0.42 + 0.62 * t, next(-0.02, 0.1))
  }
  return { wood: null, leaves: cards.build() }
}

/** A pepper vine that has climbed to the top of its pole, 2.6 m high, with red corns among the leaves. */
export function pepperVine(seed: number): Plant {
  const next = dice(seed), cards = sheets(), corns: BufferGeometry[] = [rod(0.05, 0.06, 2.6, '#7a5f42', { at: [0, 1.3, 0], surface: 'bark' }, 7)]
  for (let k = 0; k < 30; k++) {
    const high = k / 29, angle = k * 2.399 + next(-0.2, 0.2), reach = 0.34 - 0.14 * high + next(-0.04, 0.04), at = new Vector3(Math.cos(angle) * reach, 0.24 + high * 2.4, Math.sin(angle) * reach)
    const out = new Vector3(Math.cos(angle), 0.35 + high * 0.5, Math.sin(angle)).normalize(), [right, up] = across(out, next(0, 6.3), next(0.27, 0.36))
    cards.card('hedge', at, right, up, new Vector3(0, at.y - 0.25, 0), (0.42 + 0.3 * high) * next(0.85, 1.1), 0.012, next(-0.05, 0.05))
    if (k % 5 === 2) for (let i = 0; i < 5; i++) corns.push(ball(0.016, i % 2 ? '#c8321f' : '#6f9a35', { at: [at.x * 1.62, at.y - i * 0.026, at.z * 1.62] }, 5))
  }
  return { wood: merge(corns), leaves: cards.build(), far: cards.thin(26) }
}

/** Water hyacinth: round leaves and pale purple flowers that drift on a river. A patch 1.5 m across. */
export function hyacinth(seed: number): Plant {
  const next = dice(seed), cards = sheets(), middle = new Vector3(0, -0.6, 0)
  for (let k = 0; k < 16; k++) {
    const r = Math.sqrt((k + 0.5) / 16) * 0.72, angle = k * 2.39996, out = new Vector3(Math.cos(angle) * 0.35, 1, Math.sin(angle) * 0.35).normalize(), turn = next(0, 6.3), size = next(0.17, 0.25), right = new Vector3(Math.cos(turn), 0, Math.sin(turn)).multiplyScalar(size)
    cards.card('hyacinth', new Vector3(Math.cos(angle) * r, size * 0.8, Math.sin(angle) * r), right, out.multiplyScalar(size), middle, next(0.7, 1), 0.01, next(-0.03, 0.05))
  }
  return { wood: null, leaves: cards.build() }
}

/** A clipped hedge with bougainvillea growing over it, along x. Its stone border is part of the scenery. */
export function hedge(width: number, depth: number, seed: number): Plant {
  const next = dice(seed), cards = sheets(), HIGH = 0.72, middle = new Vector3()
  const cover = (count: number, place: () => [Vector3, Vector3]) => {
    for (let i = 0; i < count; i++) {
      const [at, out] = place(), lean = out.clone().add(new Vector3(next(-0.45, 0.45), next(-0.1, 0.5), next(-0.45, 0.45))).normalize(), blooming = next() < 0.3, [right, up] = across(lean, next(0, 6.3), blooming ? next(0.2, 0.3) : next(0.24, 0.34))
      middle.set(at.x, 0.1, 0)
      cards.card(blooming ? 'bougainvillea' : 'hedge', at.addScaledVector(out, blooming ? 0.05 : next(-0.05, 0.03)), right, up, middle, (0.5 + 0.5 * Math.min(at.y / HIGH, 1)) * next(0.85, 1.1), 0.012)
    }
  }
  const x = () => next(-width / 2, width / 2), side = (sign: number) => (): [Vector3, Vector3] => [new Vector3(x(), next(0.12, HIGH), (sign * depth) / 2), new Vector3(0, 0, sign)], end = (sign: number) => (): [Vector3, Vector3] => [new Vector3((sign * width) / 2, next(0.12, HIGH), next(-depth / 2, depth / 2)), new Vector3(sign, 0, 0)]
  cover(Math.round(width * depth * 9), () => [new Vector3(x(), HIGH + next(-0.04, 0.06), next(-depth / 2, depth / 2)), UP.clone()])
  for (const sign of [-1, 1]) { cover(Math.round(width * 6), side(sign)); cover(Math.round(depth * 6), end(sign)) }
  return { wood: null, leaves: cards.build(), far: cards.thin(22) }
}

/** Single blades, one unit wide and high, that lean out and bend over. Seen from above they are a tuft too, which crossed cards are not. */
export function tuft() {
  const cards = sheets(), next = dice(5), COUNT = 11
  for (let i = 0; i < COUNT; i++) {
    const turn = i * 2.399, from = 0.42 * Math.sqrt((i + 0.5) / COUNT), out = new Vector3(Math.cos(turn + 0.6), 0, Math.sin(turn + 0.6)), side = new Vector3(-out.z, 0, out.x).multiplyScalar(next(0.017, 0.03)), root = new Vector3(Math.cos(turn) * from, 0, Math.sin(turn) * from)
    const tall = next(0.55, 1), lean = next(0.08, 0.3), warm = next(-0.02, 0.12), middle = root.clone().addScaledVector(out, lean * 0.35).setY(tall * 0.6), tip = root.clone().addScaledVector(out, lean).setY(tall)
    const put = (at: Vector3, shade: number, sway: number) => cards.point(at, UP, ...GREEN, shade, sway, warm)
    const a = put(root.clone().sub(side), 0.42, 0), b = put(root.clone().add(side), 0.42, 0), c = put(middle.clone().addScaledVector(side, 0.8), 0.8, 0.02), d = put(middle.clone().addScaledVector(side, -0.8), 0.8, 0.02), e = put(tip, 1.08, 0.05)
    cards.index.push(a, b, c, a, c, d, d, c, e)
  }
  return cards.build()
}

/** Beach morning glory, flat on the sand: 2 by 1. */
export function creeper() {
  const cards = sheets()
  cards.card('creeper', new Vector3(0, 0.035, 0), new Vector3(1, 0, 0), new Vector3(0, 0, -0.5), new Vector3(0, -6, 0), 1, 0)
  return cards.build()
}

/** The crown of a tree in the woods, one unit in radius. Too far away for a trunk. */
export function crown(seed: number) {
  const next = dice(seed), cards = sheets(), middle = new Vector3(0, -0.35, 0), COUNT = 15
  for (let k = 0; k < COUNT; k++) {
    const high = 1 - (1.35 * (k + 0.5)) / COUNT, angle = k * 2.399, flat = Math.sqrt(1 - high * high), out = new Vector3(Math.cos(angle) * flat, high, Math.sin(angle) * flat), [right, up] = across(out.clone().add(new Vector3(next(-0.3, 0.3), 0.25, next(-0.3, 0.3))).normalize(), next(0, 6.3), next(0.55, 0.72))
    cards.card('broad', out.clone().multiplyScalar(next(0.55, 0.8)), right, up, middle, 0.55 + 0.55 * Math.max(high, 0), 0.02)
  }
  return cards.build()
}
