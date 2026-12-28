import { BufferAttribute, BufferGeometry, Color } from 'three'

export type BirdKind = 'egret' | 'raptor' | 'swift'

type Point = readonly [x: number, y: number, z: number]
/** Triangles with colours. `beat` says how far out on a wing a corner is: that much it goes up and down. */
function sheet() {
  const position: number[] = [], color: number[] = [], beat: number[] = [], paint = new Color()
  return {
    /** A flat piece with its corners in order. */
    face(points: readonly Point[], colour: string, beats?: readonly number[]) {
      paint.set(colour)
      for (let i = 1; i + 1 < points.length; i++) for (const k of [0, i, i + 1]) { position.push(...points[k]!); color.push(paint.r, paint.g, paint.b); beat.push(beats?.[k] ?? 0) }
    },
    build() {
      const made = new BufferGeometry()
      for (const [name, list, size] of [['position', position, 3], ['color', color, 3], ['beat', beat, 1]] as const) made.setAttribute(name, new BufferAttribute(new Float32Array(list), size))
      return made
    },
  }
}

interface Shape { body: string; tip: string; /** Leading and trailing edge of the wing at the body, at the wrist and at the tip. */ wing: readonly [number, number][]; long: number; thick: number; beak: string; legs?: string; /** How deep the tail is cut. */ fork: number; tail: number }
const SHAPES: Record<BirdKind, Shape> = {
  // Little egret: white, the neck folded back, black legs stretched out behind
  egret: { body: '#f4f3ec', tip: '#e6e7e2', wing: [[-0.2, 0.2], [-0.27, 0.17], [-0.06, 0.12]], long: 0.36, thick: 0.075, beak: '#2b2a28', legs: '#26272a', fork: 0, tail: 0.1 },
  // Black kite: broad, fingered wings and a tail with a shallow fork
  raptor: { body: '#4d3a2a', tip: '#2a211b', wing: [[-0.19, 0.17], [-0.25, 0.13], [-0.12, 0.09]], long: 0.32, thick: 0.08, beak: '#3a3128', fork: 0.05, tail: 0.2 },
  // Swiftlet: a sickle with hardly a body
  swift: { body: '#2c2926', tip: '#1d1c1c', wing: [[-0.15, 0.08], [-0.16, 0.02], [0.2, 0.23]], long: 0.27, thick: 0.07, beak: '#1c1b1a', fork: 0.07, tail: 0.13 },
}

/** A bird that flies towards -z, one unit from the middle to the tip of a wing. */
export function bird(kind: BirdKind) {
  const { body, tip, wing: [root, wrist, end], long, thick, beak, legs, fork, tail } = SHAPES[kind], cards = sheet(), out = 0.06, joint = 0.46
  for (const side of [-1, 1]) {
    const at = (x: number, z: number): Point => [side * x, 0, z]
    cards.face([at(out, root![0]), at(joint, wrist![0]), at(joint, wrist![1]), at(out, root![1])], body, [0, 0.4, 0.4, 0])
    cards.face([at(joint, wrist![0]), at(1, end![0]), at(1, end![1]), at(joint, wrist![1])], tip, [0.4, 1, 1, 0.4])
    cards.face([[0, 0, long], [side * 0.09, 0, long + tail], [0, 0, long + tail - fork]], tip)
  }
  const nose: Point = [0, 0.01, -long], back: Point = [0, 0, long], ring: Point[] = [[thick, 0, -0.04], [0, thick, -0.06], [-thick, 0, -0.04], [0, -thick, -0.02]]
  ring.forEach((point, i) => { const next = ring[(i + 1) % 4]!; cards.face([nose, point, next], body); cards.face([back, next, point], body) })
  cards.face([[0.018, 0.01, -long + 0.01], [0, 0.005, -long - 0.13], [-0.018, 0.01, -long + 0.01]], beak)
  if (legs) cards.face([[0.02, -0.01, long - 0.05], [0.02, -0.01, long + 0.26], [-0.02, -0.01, long + 0.26], [-0.02, -0.01, long - 0.05]], legs)
  return cards.build()
}

/** Paper kites: a crescent on bamboo with two tails, in the colours of `paints`. One unit from the middle to the tip, seen from the front in the plane of x and y. */
export function kite([main, stripe, tail]: readonly [string, string, string]) {
  const cards = sheet(), PARTS = 10
  const upper = (x: number) => 0.34 - 0.5 * x * x, lower = (x: number) => -0.2 + 0.1 * x * x - 0.06 * Math.cos(x * 9)
  for (let i = 0; i < PARTS; i++) {
    const a = -1 + (2 * i) / PARTS, b = -1 + (2 * (i + 1)) / PARTS, bow = (x: number) => -0.16 * x * x
    cards.face([[a, upper(a), bow(a)], [b, upper(b), bow(b)], [b, lower(b), bow(b)], [a, lower(a), bow(a)]], i % 3 === 1 ? stripe : main)
  }
  cards.face([[-0.16, 0.42, 0.02], [0.16, 0.42, 0.02], [0.1, -0.5, 0.05], [-0.1, -0.5, 0.05]], stripe)
  // The tails trail in the wind: `beat` is how far down a corner hangs.
  for (const side of [-0.32, 0.32]) for (let i = 0; i < 9; i++) { const a = i / 9, b = (i + 1) / 9, y = (t: number) => -0.2 - 2.3 * t; cards.face([[side - 0.045, y(a), 0], [side + 0.045, y(a), 0], [side + 0.045, y(b), 0], [side - 0.045, y(b), 0]], i % 2 ? tail : main, [a, a, b, b]) }
  return cards.build()
}
