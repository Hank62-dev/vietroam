import type { BufferGeometry } from 'three'
import { ball, box, capsule, merge, rod, soft } from '@/shared/lib/mesh-kit'
import { leafHat, pair, type Body } from './body'

const SKIN = '#d29468', HAIR = '#241a16'
const JACKET = '#a89d72', JACKET_DARK = '#8f855f', CUFF = '#bdb48d', TEE = '#f1ebdd'
const TROUSERS = '#5d5b45', PATCH = '#4a4735', ROLLED = '#8b8870', SOCK = '#b9b19c'
const LEATHER = '#6b4326', STRAP = '#5a3820', BRASS = '#c9a24a', BOOT = '#8a5530', SOLE = '#3b2a20'
const CANVAS = '#8d6a42', FLAP = '#7b5936', MAT = '#a79c86', MAT_DARK = '#83796a', STEEL = '#8e9aa0', PAPER = '#e9dcb8', ROPE = '#b99a68'

const lie = Math.PI / 2

function head(): BufferGeometry[] {
  return [
    rod(0.05, 0.062, 0.12, SKIN, { at: [0, 1.42, 0] }),
    ball(0.125, SKIN, { at: [0, 1.545, -0.004], scale: [0.9, 1.12, 0.98] }, 16),
    ball(0.02, SKIN, { at: [0, 1.525, -0.125], scale: [0.8, 1.1, 1] }, 8),
    // Hair: a cap, a fringe under the hat, and the nape.
    ball(0.13, HAIR, { at: [0, 1.578, 0.022], scale: [0.98, 1, 0.98] }, 16),
    ...[-0.075, -0.028, 0.022, 0.07].map((x, i) => ball(0.036, HAIR, { at: [x, 1.622 - (i % 2) * 0.008, -0.095 + Math.abs(x) * 0.35], turn: [0, 0, x * 5], scale: [0.8, 1.1, 0.6] }, 8)),
    ...[-1, 1].flatMap((side) => [
      ball(0.026, SKIN, { at: [side * 0.113, 1.54, 0.005], scale: [0.5, 1.1, 0.8] }, 8),
      ball(0.0165, '#fbf7ef', { at: [side * 0.043, 1.556, -0.107], scale: [1.15, 0.95, 0.5] }, 8),
      ball(0.0105, '#2a1a12', { at: [side * 0.042, 1.556, -0.1165], scale: [1, 1.1, 0.5] }, 8),
      box(0.036, 0.008, 0.01, HAIR, { at: [side * 0.044, 1.585, -0.112], turn: [0, side * -0.3, side * 0.1] }),
      // Strings of the hat, tied under the chin.
      box(0.007, 0.21, 0.007, LEATHER, { at: [side * 0.078, 1.535, -0.04], turn: [0.18, 0, side * -0.52] }),
    ]),
    ball(0.013, LEATHER, { at: [0, 1.41, -0.066] }, 6),
    // A small smile: a dark line with its corners up.
    box(0.034, 0.007, 0.008, '#8e4433', { at: [0, 1.485, -0.111] }),
    ...[-1, 1].map((side) => box(0.017, 0.006, 0.008, '#8e4433', { at: [side * 0.023, 1.49, -0.109], turn: [0, 0, side * 0.6] })),
    ...leafHat(0.31, 0.28, 1.61),
  ]
}

/** An open jacket over a white shirt, with a belt and a pouch. */
function clothes(): BufferGeometry[] {
  return [
    capsule(0.17, 0.26, JACKET, { at: [0, 1.17, 0.004], scale: [1.17, 1, 0.8] }),
    rod(0.193, 0.214, 0.2, JACKET, { at: [0, 0.98, 0.004], scale: [1, 1, 0.74] }, 16),
    // The shirt shows in the gap.
    capsule(0.08, 0.27, TEE, { at: [0, 1.165, -0.098], scale: [0.9, 1.05, 0.62] }),
    soft(0.125, 0.14, 0.05, TEE, { at: [0, 0.975, -0.137] }),
    ...[-1, 1].flatMap((side) => [
      box(0.022, 0.42, 0.014, JACKET_DARK, { at: [side * 0.076, 1.1, -0.15], turn: [0.04, side * 0.3, side * 0.03] }),
      soft(0.085, 0.09, 0.02, JACKET, { at: [side * 0.125, 1.18, -0.127], turn: [0, side * -0.55, 0] }),
      soft(0.09, 0.028, 0.026, JACKET_DARK, { at: [side * 0.125, 1.218, -0.129], turn: [0, side * -0.55, 0] }),
      ball(0.0065, BRASS, { at: [side * 0.13, 1.21, -0.143] }, 6),
      // Collar
      soft(0.09, 0.05, 0.024, CUFF, { at: [side * 0.062, 1.372, -0.088], turn: [0.5, side * 0.35, side * 0.75] }),
      // Straps of the backpack
      soft(0.042, 0.36, 0.022, STRAP, { at: [side * 0.13, 1.235, -0.118], turn: [-0.18, side * -0.5, side * 0.05] }),
      soft(0.045, 0.024, 0.25, STRAP, { at: [side * 0.128, 1.372, 0.01], turn: [0, 0, side * -0.5] }),
    ]),
    soft(0.2, 0.05, 0.09, CUFF, { at: [0, 1.39, 0.045], turn: [-0.2, 0, 0] }),
    // A compass on the chest
    rod(0.022, 0.022, 0.012, BRASS, { at: [-0.098, 1.268, -0.146], turn: [lie, 0, -0.45] }, 14),
    rod(0.016, 0.016, 0.014, '#f7f1e2', { at: [-0.098, 1.268, -0.1475], turn: [lie, 0, -0.45] }, 14),
    capsule(0.12, 0.08, TROUSERS, { at: [0, 0.89, 0], scale: [1.45, 0.9, 1.02] }),
    rod(0.166, 0.166, 0.04, LEATHER, { at: [0, 0.915, -0.012], scale: [1.08, 1, 0.92] }, 16),
    soft(0.05, 0.042, 0.016, BRASS, { at: [0, 0.915, -0.166] }),
    soft(0.07, 0.1, 0.1, CANVAS, { at: [-0.222, 0.86, -0.02] }), soft(0.078, 0.045, 0.108, FLAP, { at: [-0.222, 0.895, -0.02] }), ball(0.009, BRASS, { at: [-0.262, 0.872, -0.02] }, 6),
  ]
}

/** What the camera sees all day: the backpack with everything tied to it. */
function backpack(): BufferGeometry[] {
  const buckle = (x: number, y: number, z: number) => soft(0.034, 0.024, 0.012, BRASS, { at: [x, y, z] })
  return [
    soft(0.34, 0.43, 0.19, CANVAS, { at: [0, 1.165, 0.235] }, 0.06),
    soft(0.35, 0.16, 0.2, FLAP, { at: [0, 1.325, 0.243] }, 0.05),
    soft(0.25, 0.17, 0.08, CANVAS, { at: [0, 1.055, 0.345] }, 0.03), soft(0.26, 0.07, 0.088, FLAP, { at: [0, 1.115, 0.346] }, 0.025),
    ...[-1, 1].flatMap((side) => [
      soft(0.026, 0.3, 0.014, STRAP, { at: [side * 0.09, 1.27, 0.343] }), buckle(side * 0.09, 1.215, 0.351),
      soft(0.022, 0.12, 0.012, STRAP, { at: [side * 0.075, 1.075, 0.392] }), buckle(side * 0.075, 1.07, 0.398),
      soft(0.075, 0.18, 0.14, CANVAS, { at: [side * 0.195, 1.07, 0.235] }, 0.03),
      soft(0.024, 0.13, 0.17, STRAP, { at: [side * 0.115, 1.455, 0.215], turn: [0.1, 0, 0] }, 0.01),
    ]),
    // Rolled sleeping mat, with the roll showing at both ends
    rod(0.072, 0.072, 0.43, MAT, { at: [0, 1.462, 0.225], turn: [0, 0, lie] }, 16),
    ...[0.052, 0.034, 0.016].map((radius, i) => rod(radius, radius, 0.434 + i * 0.003, i % 2 ? MAT : MAT_DARK, { at: [0, 1.462, 0.225], turn: [0, 0, lie] }, 14)),
    // Bottle on the left, rolled maps on the right
    rod(0.036, 0.036, 0.17, STEEL, { at: [-0.212, 1.17, 0.235] }, 12), rod(0.02, 0.034, 0.03, STEEL, { at: [-0.212, 1.268, 0.235] }, 12), rod(0.021, 0.021, 0.03, '#4c565b', { at: [-0.212, 1.295, 0.235] }, 10),
    ...[[0.2, 0.21, 0.1, 0.06], [0.208, 0.262, -0.08, 0.02]].flatMap(([x, z, lean, lift]) => [
      rod(0.019, 0.019, 0.26, PAPER, { at: [x!, 1.2 + lift!, z!], turn: [lean!, 0, -0.08] }, 10), rod(0.011, 0.011, 0.263, '#b59f70', { at: [x!, 1.2 + lift!, z!], turn: [lean!, 0, -0.08] }, 8),
    ]),
    // A coil of rope
    ...[0, 1, 2].map((i) => capsule(0.009, 0.17, ROPE, { at: [-0.225 - (i % 2) * 0.012, 0.93, 0.265 + i * 0.02], turn: [(i - 1) * 0.12, 0, 0] })),
    rod(0.026, 0.026, 0.03, ROPE, { at: [-0.23, 0.955, 0.285] }, 10),
  ]
}

let made: Body | undefined

/** The player, after the costume sheet: leaf hat, open jacket, cargo trousers, boots and a well-filled backpack. */
export function travellerBody(): Body {
  return (made ??= {
    trunk: merge([...head(), ...clothes(), ...backpack()]),
    upperArm: pair((side) => [
      capsule(0.058, 0.2, JACKET, { at: [0, -0.125, 0] }),
      soft(0.02, 0.07, 0.075, JACKET_DARK, { at: [side * 0.054, -0.11, 0] }),
      rod(0.066, 0.064, 0.075, CUFF, { at: [0, -0.245, 0] }, 14),
    ]),
    lowerArm: pair((side) => [
      capsule(0.04, 0.17, SKIN, { at: [0, -0.12, 0] }),
      soft(0.05, 0.1, 0.075, SKIN, { at: [0, -0.275, -0.005] }, 0.022), capsule(0.012, 0.035, SKIN, { at: [side * -0.018, -0.262, -0.045], turn: [0.45, 0, 0] }),
      // A braided bracelet on the left, a watch on the right
      ...(side < 0
        ? [rod(0.044, 0.044, 0.016, LEATHER, { at: [0, -0.2, 0] }, 12), rod(0.044, 0.044, 0.014, STRAP, { at: [0, -0.218, 0] }, 12)]
        : [rod(0.043, 0.043, 0.02, STRAP, { at: [0, -0.21, 0] }, 12), rod(0.02, 0.02, 0.014, BRASS, { at: [0.044, -0.21, 0], turn: [0, 0, lie] }, 12)]),
    ]),
    thigh: pair((side) => [
      capsule(0.086, 0.3, TROUSERS, { at: [0, -0.2, 0] }),
      soft(0.03, 0.13, 0.11, TROUSERS, { at: [side * 0.082, -0.24, 0.005] }), soft(0.036, 0.04, 0.118, PATCH, { at: [side * 0.082, -0.185, 0.005] }),
    ]),
    shin: pair(() => [
      rod(0.079, 0.07, 0.26, TROUSERS, { at: [0, -0.13, 0] }, 14), ball(0.081, TROUSERS, { at: [0, 0, 0] }),
      soft(0.1, 0.15, 0.03, PATCH, { at: [0, -0.05, -0.07] }),
      rod(0.074, 0.076, 0.05, ROLLED, { at: [0, -0.262, 0] }, 14), rod(0.048, 0.048, 0.05, SOCK, { at: [0, -0.3, 0] }, 12),
      rod(0.056, 0.06, 0.085, BOOT, { at: [0, -0.35, 0.004] }, 14), rod(0.059, 0.059, 0.018, SOLE, { at: [0, -0.312, 0.004] }, 14),
      soft(0.108, 0.075, 0.23, BOOT, { at: [0, -0.39, -0.045] }, 0.034), box(0.112, 0.024, 0.24, SOLE, { at: [0, -0.428, -0.045] }),
      ...[0, 1, 2].map((i) => box(0.05, 0.007, 0.008, '#d8c6a0', { at: [0, -0.335 - i * 0.02, -0.056 - i * 0.012], turn: [0.6, 0, 0] })),
    ]),
  })
}
