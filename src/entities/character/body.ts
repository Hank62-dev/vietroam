import type { BufferGeometry } from 'three'
import { ball, box, capsule, merge, rod } from '@/shared/lib/mesh-kit'

export interface Outfit {
  shirt: string
  trousers: string
  skin: string
  hair: string
  hat: 'non-la' | 'cap' | 'none'
}

/** Where the limbs turn. Feet at 0, facing -z, 1.7 m tall. */
export const JOINT = { hip: 0.86, hipSide: 0.1, knee: 0.42, shoulder: 1.34, shoulderSide: 0.22, elbow: 0.27 }

/** Left and right, seen by the person. */
type Pair = [BufferGeometry, BufferGeometry]
export interface Body { trunk: BufferGeometry; upperArm: Pair; lowerArm: Pair; thigh: Pair; shin: Pair }

/** Builds a limb for both sides; `side` is -1 on the left. */
export const pair = (build: (side: -1 | 1) => BufferGeometry[]): Pair => [merge(build(-1)), merge(build(1))]
const same = (pieces: BufferGeometry[]): Pair => { const limb = merge(pieces); return [limb, limb] }

/** A conical hat of palm leaf: rings of leaf in two tones, the way the bamboo hoops divide it. */
export function leafHat(radius: number, height: number, bottom: number) {
  const rings = 7
  return Array.from({ length: rings }, (_, i) => {
    const wide = radius * (1 - i / rings), narrow = radius * (1 - (i + 1) / rings)
    return rod(Math.max(narrow, 0.004), wide, height / rings, i % 2 ? '#d3b673' : '#dcc284', { at: [0, bottom + (height * (i + 0.5)) / rings, 0.01] }, 24)
  })
}

const made = new Map<string, Body>()

/** Two people in the same clothes share their geometry. */
export function bodyOf(outfit: Outfit): Body {
  const key = JSON.stringify(outfit), known = made.get(key)
  if (known) return known
  const { shirt, trousers, skin, hair, hat } = outfit
  const trunk = [
    capsule(0.17, 0.3, shirt, { at: [0, 1.16, 0], scale: [1.12, 1, 0.78] }),
    capsule(0.12, 0.08, trousers, { at: [0, 0.89, 0], scale: [1.4, 0.9, 1] }),
    rod(0.055, 0.065, 0.12, skin, { at: [0, 1.42, 0] }),
    ball(0.125, skin, { at: [0, 1.54, 0], scale: [0.92, 1.12, 1] }),
    ball(0.024, skin, { at: [0, 1.525, -0.125] }, 6),
    ...[-1, 1].map((side) => ball(0.014, '#22282c', { at: [side * 0.045, 1.555, -0.115] }, 6)),
    ball(0.132, hair, { at: [0, 1.575, 0.02], scale: [0.96, 1, 1] }),
  ]
  if (hat === 'non-la') trunk.push(...leafHat(0.33, 0.27, 1.625))
  if (hat === 'cap') trunk.push(ball(0.138, '#2f5d62', { at: [0, 1.6, 0.01], scale: [1, 0.8, 1] }), box(0.17, 0.02, 0.13, '#2f5d62', { at: [0, 1.61, -0.17], turn: [-0.1, 0, 0] }))
  const body: Body = {
    trunk: merge(trunk),
    upperArm: same([capsule(0.052, 0.2, shirt, { at: [0, -0.13, 0] })]),
    lowerArm: same([capsule(0.042, 0.17, skin, { at: [0, -0.12, 0] }), ball(0.05, skin, { at: [0, -0.26, 0] }, 8)]),
    thigh: same([capsule(0.08, 0.3, trousers, { at: [0, -0.2, 0] })]),
    shin: same([ball(0.074, trousers, { at: [0, 0, 0] }), rod(0.072, 0.062, 0.36, trousers, { at: [0, -0.18, 0] }), box(0.1, 0.07, 0.24, '#5b3f2e', { at: [0, -0.4, -0.045] })]),
  }
  made.set(key, body)
  return body
}
