import type { BufferGeometry } from 'three'
import { ball, box, capsule, cone, move, ring, rod, soft, turned } from '@/shared/lib/mesh-kit'
import type { Vec3 } from '@/shared/lib/world'

const CHINA = '#f3f0e8', STEEL = '#b9c0c4', range = <T>(count: number, make: (i: number) => T) => Array.from({ length: count }, (_, i) => make(i))
/** The same scatter every time. */
const chance = (i: number) => { const s = Math.sin(i * 127.1 + 11.7) * 43758.5453; return s - Math.floor(s) }

/** Folding steel table, 72 cm high, with what stands on every table of a street kitchen. */
export const table = (at: Vec3): BufferGeometry[] => move([
  box(0.72, 0.025, 0.9, STEEL, { at: [0, 0.708, 0], surface: 'steel' }), box(0.74, 0.03, 0.02, STEEL, { at: [0, 0.7, 0.45], surface: 'steel' }), box(0.74, 0.03, 0.02, STEEL, { at: [0, 0.7, -0.45], surface: 'steel' }), box(0.02, 0.03, 0.9, STEEL, { at: [0.36, 0.7, 0], surface: 'steel' }), box(0.02, 0.03, 0.9, STEEL, { at: [-0.36, 0.7, 0], surface: 'steel' }),
  ...[-1, 1].flatMap((side) => [-1, 1].map((lean) => rod(0.011, 0.011, 1.0, STEEL, { at: [lean * 0.0, 0.35, side * 0.38], turn: [0, 0, lean * 0.76], surface: 'steel' }, 6))),
  // Chopsticks and spoons in a tin, chilli sauce, fish sauce, paper napkins, limes
  turned([[0.038, 0], [0.042, 0.11], [0.038, 0.11], [0.035, 0.01]], STEEL, { at: [0.03, 0.72, 0.33], surface: 'steel' }, 12), ...range(9, (i) => rod(0.0035, 0.0025, 0.22, i % 4 ? '#8a4a2a' : STEEL, { at: [0.03 + (chance(i) - 0.5) * 0.045, 0.835, 0.33 + (chance(i + 9) - 0.5) * 0.045], turn: [(chance(i + 3) - 0.5) * 0.3, 0, (chance(i + 5) - 0.5) * 0.3] }, 5)),
  turned([[0, 0], [0.026, 0], [0.026, 0.1], [0.01, 0.135], [0.008, 0.165], [0, 0.165]], '#b3261a', { at: [-0.1, 0.72, 0.36] }, 10), rod(0.009, 0.011, 0.022, '#2f8a47', { at: [-0.1, 0.89, 0.36] }, 8),
  turned([[0, 0], [0.024, 0], [0.024, 0.11], [0.009, 0.15], [0.009, 0.18], [0, 0.18]], '#5a2d14', { at: [0.13, 0.72, 0.37] }, 10), box(0.12, 0.07, 0.07, '#2c7a8c', { at: [0.24, 0.755, 0.3] }), box(0.1, 0.012, 0.05, '#f6f4ee', { at: [0.24, 0.795, 0.3] }),
  turned([[0, 0], [0.03, 0], [0.05, 0.02], [0.047, 0.022], [0.028, 0.005], [0, 0.005]], CHINA, { at: [-0.23, 0.72, 0.33] }, 12), ...range(4, (i) => ball(0.014, i % 2 ? '#7fa83a' : '#94b84c', { at: [-0.23 + Math.cos(i * 1.6) * 0.018, 0.735, 0.33 + Math.sin(i * 1.6) * 0.018] }, 7)),
], { at })

/** Everything on a plate or in a bowl stands on y = 0. */
const bowl = (radius: number, height: number, rim = '#2c5a8f') => [
  turned([[0, 0.012], [radius * 0.45, 0.012], [radius * 0.45, 0], [radius * 0.52, 0], [radius * 0.55, height * 0.16], [radius * 0.86, height * 0.55], [radius, height], [radius * 0.965, height], [radius * 0.82, height * 0.56], [radius * 0.5, height * 0.2], [0, height * 0.18]], CHINA, {}, 28),
  ring(radius * 0.985, 0.0028, rim, { at: [0, height, 0], turn: [Math.PI / 2, 0, 0] }, 28),
]
const plate = (radius: number, color = CHINA) => turned([[0, 0.004], [radius * 0.55, 0.004], [radius * 0.6, 0], [radius * 0.66, 0.005], [radius, 0.02], [radius * 0.985, 0.023], [radius * 0.68, 0.011], [0, 0.01]], color, {}, 28)
const herbs = (count: number, spread: number, seed: number) => range(count, (i) => ball(0.016 + chance(i + seed) * 0.012, ['#4d8a34', '#3a7030', '#6da344', '#5a8f3a'][i % 4]!, { at: [(chance(i * 3 + seed) - 0.5) * spread, 0.012 + chance(i * 5 + seed) * 0.03, (chance(i * 7 + seed) - 0.5) * spread], scale: [1.3, 0.22, 0.8], turn: [chance(i) - 0.5, i * 2.1, chance(i + 1) - 0.5] }, 6))

const noodles = () => [
  ...bowl(0.105, 0.082), turned([[0, 0.066], [0.095, 0.066]], '#c98a45', { surface: 'broth' }, 28),
  ...range(34, (i) => ring(0.022 + chance(i) * 0.03, 0.0026, '#f4ecd9', { at: [(chance(i + 40) - 0.5) * 0.085, 0.064 + chance(i + 80) * 0.006, (chance(i + 120) - 0.5) * 0.085], turn: [Math.PI / 2 + (chance(i + 7) - 0.5) * 0.4, (chance(i + 17) - 0.5) * 0.4, i], scale: [1, 0.7, 1] }, 12, 4.2)),
  ...range(5, (i) => rod(0.021, 0.021, 0.007, '#d8974a', { at: [Math.cos(i * 1.1) * 0.045, 0.074 + i * 0.002, Math.sin(i * 1.1) * 0.045], turn: [0.25, i, 0.2] }, 12)),
  ...range(12, (i) => rod(0.0035, 0.0035, 0.003, i % 3 ? '#5da03c' : '#d3382a', { at: [(chance(i + 200) - 0.5) * 0.12, 0.077, (chance(i + 230) - 0.5) * 0.12] }, 6)),
  ...move([plate(0.095), ...herbs(16, 0.12, 5)], { at: [0.02, 0, -0.23] }),
]
const sausages = () => [
  plate(0.13), ...range(6, (i) => capsule(0.0115, 0.085, '#8a3f1f', { at: [-0.055 + i * 0.022, 0.022, 0.004 * (i % 2)], turn: [Math.PI / 2, 0, 0.05 * (i % 3)] })), ...range(5, (i) => rod(0.0065, 0.0065, 0.1, '#c98638', { at: [-0.04 + i * 0.02, 0.036, 0.06], turn: [0, 0.4 + i * 0.1, Math.PI / 2] }, 7)),
  ...move([plate(0.1), ...herbs(20, 0.13, 25)], { at: [0.03, 0, -0.25] }), ...move([plate(0.085), ...range(6, (i) => rod(0.074, 0.074, 0.0012, '#f3efe2', { at: [chance(i) * 0.006, 0.013 + i * 0.0018, 0] }, 20))], { at: [0.02, 0, 0.2] }),
  ...move([...bowl(0.04, 0.032), turned([[0, 0.025], [0.034, 0.025]], '#a5612c', { surface: 'broth' }, 16), ...range(6, (i) => ball(0.003, '#e8cf9a', { at: [(chance(i) - 0.5) * 0.04, 0.027, (chance(i + 6) - 0.5) * 0.04] }, 5))], { at: [-0.12, 0, -0.13] }),
]
const cakes = () => [
  plate(0.125, '#a65f3e'), ...range(8, (i) => { const angle = (i / 7) * Math.PI * 2, out = i === 7 ? 0 : 0.072; return [turned([[0, 0], [0.024, 0.004], [0.031, 0.02], [0.028, 0.023], [0, 0.017]], '#efdcae', { at: [Math.cos(angle) * out, 0.011, Math.sin(angle) * out] }, 14), ball(0.017, i % 2 ? '#f2b33c' : '#e98d5c', { at: [Math.cos(angle) * out, 0.03, Math.sin(angle) * out], scale: [1, 0.3, 1] }, 10), rod(0.003, 0.003, 0.003, '#4f963a', { at: [Math.cos(angle) * out + 0.006, 0.036, Math.sin(angle) * out] }, 5)] }).flat(),
  ...move([...bowl(0.052, 0.045), turned([[0, 0.034], [0.045, 0.034]], '#b9762c', { surface: 'broth' }, 18), ball(0.012, '#a9622f', { at: [0.012, 0.035, 0.005] }, 8), rod(0.003, 0.003, 0.003, '#d3382a', { at: [-0.012, 0.036, 0.01] }, 5)], { at: [0.02, 0, -0.2] }),
  ...move([plate(0.07), ...herbs(10, 0.08, 45)], { at: [0.02, 0, 0.2] }),
]
/** Fried cakes of cuttlefish, rolls of steamed rice sheet, fish sauce with a slice of chilli. */
const cuttlefish = () => [
  plate(0.12), ...range(7, (i) => { const angle = (i / 6) * Math.PI * 2, out = i === 6 ? 0 : 0.055; return turned([[0, 0], [0.024, 0.001], [0.03, 0.008], [0.028, 0.017], [0.015, 0.021], [0, 0.02]], ['#c98432', '#b8722a', '#d6953f'][i % 3]!, { at: [Math.cos(angle) * out, i === 6 ? 0.028 : 0.012, Math.sin(angle) * out], turn: [0.08 * Math.sin(i), i, 0.1 * Math.cos(i * 2)] }, 14) }),
  ...move([plate(0.105), ...range(7, (i) => capsule(0.0125, 0.075, '#f4f0e4', { at: [-0.05 + i * 0.0165, 0.021 + (i % 2) * 0.002, 0], turn: [Math.PI / 2, 0, 0.04 * (i % 3)] })), ...range(14, (i) => rod(0.003, 0.003, 0.012, i % 2 ? '#9c5a22' : '#b9742f', { at: [(chance(i + 300) - 0.5) * 0.09, 0.036, (chance(i + 330) - 0.5) * 0.06], turn: [1.4, chance(i) * 3, 0] }, 5))], { at: [0.02, 0, -0.25] }),
  ...move([...bowl(0.045, 0.036), turned([[0, 0.027], [0.038, 0.027]], '#a8641f', { surface: 'broth' }, 16), rod(0.005, 0.005, 0.002, '#d3382a', { at: [0.01, 0.029, 0.006] }, 8)], { at: [-0.02, 0, 0.19] }), ...move([plate(0.07), ...herbs(12, 0.08, 65)], { at: [0.13, 0, 0.17] }),
]
/** The shelled tails of mantis shrimps on noodles, with tomato and dill. */
const mantis = () => [
  ...noodles().slice(0, 3), ...range(30, (i) => ring(0.022 + chance(i) * 0.03, 0.0021, '#f7f1e2', { at: [(chance(i + 40) - 0.5) * 0.085, 0.064 + chance(i + 80) * 0.006, (chance(i + 120) - 0.5) * 0.085], turn: [Math.PI / 2 + (chance(i) - 0.5) * 0.4, 0, 0] }, 14)),
  ...range(5, (i) => { const angle = i * 0.62 - 1.2, x = Math.cos(angle) * 0.045, z = Math.sin(angle) * 0.05; return range(6, (k) => capsule(0.0085 - k * 0.0008, 0.012, k % 2 ? '#f0b99a' : '#e79a7d', { at: [x + (k - 2.5) * 0.0105 * Math.cos(angle + 1), 0.076 + 0.003 * Math.sin(k), z + (k - 2.5) * 0.0105 * Math.sin(angle + 1)], turn: [0, -(angle + 1) + Math.PI / 2, Math.PI / 2] })) }).flat(),
  ...range(3, (i) => box(0.026, 0.008, 0.02, '#cf3f24', { at: [-0.05 + i * 0.018, 0.074, 0.035 + (i % 2) * 0.014], turn: [0.2, i, 0.1] })), ...range(14, (i) => rod(0.0025, 0.0025, 0.014, i % 3 ? '#4d8a34' : '#7fb04a', { at: [(chance(i + 400) - 0.5) * 0.12, 0.078, (chance(i + 430) - 0.5) * 0.12], turn: [1.5, chance(i) * 3, 0] }, 5)),
  ...move([plate(0.095), ...herbs(16, 0.12, 85)], { at: [0.02, 0, -0.23] }),
]
/** A saucer of dip in front of the dish. */
const dip = (broth: string, x = -0.12, z = 0.15) => move([...bowl(0.042, 0.034), turned([[0, 0.026], [0.036, 0.026]], broth, { surface: 'broth' }, 16), rod(0.005, 0.005, 0.002, '#d3382a', { at: [0.01, 0.028, 0.006] }, 8)], { at: [x, 0, z] })
const side = (seed: number, z = -0.24) => move([plate(0.095), ...herbs(18, 0.12, seed)], { at: [0.02, 0, z] })
/** Crusts of puffed rice, a bowl of goat stew to pour over them. */
const riceCrust = () => [
  plate(0.13), ...range(7, (i) => { const angle = i * 2.4, out = i ? 0.05 : 0; return [turned([[0, 0], [0.038, 0.002], [0.043, 0.008], [0.036, 0.015], [0, 0.013]], ['#e9b85c', '#dca04c', '#f0c878'][i % 3]!, { at: [Math.cos(angle) * out, 0.012 + i * 0.006, Math.sin(angle) * out], turn: [0.22 * Math.sin(i * 2), i, 0.22 * Math.cos(i)] }, 11), ...range(16, (k) => ball(0.0052, k % 3 ? '#f6dc9e' : '#e2ab55', { at: [Math.cos(angle) * out + (chance(i * 20 + k) - 0.5) * 0.06, 0.027 + i * 0.006, Math.sin(angle) * out + (chance(i * 31 + k) - 0.5) * 0.06] }, 5))] }).flat(),
  ...move([...bowl(0.075, 0.058), turned([[0, 0.046], [0.066, 0.046]], '#8a4a1f', { surface: 'broth' }, 22), ...range(9, (i) => box(0.018, 0.012, 0.014, i % 3 ? '#74402a' : '#d9772f', { at: [Math.cos(i * 2.4) * 0.036, 0.049, Math.sin(i * 2.4) * 0.036], turn: [0.2, i, 0.2] })), ...range(8, (i) => rod(0.0028, 0.0028, 0.01, '#5da03c', { at: [(chance(i + 60) - 0.5) * 0.08, 0.052, (chance(i + 66) - 0.5) * 0.08], turn: [1.5, i, 0] }, 5))], { at: [0.03, 0, -0.23] }), ...side(105, 0.24),
]
/** Thin slices of goat with lime, sesame and lemon grass, leaves to roll them in, bean sauce. */
const goat = () => [
  plate(0.135), ...range(30, (i) => box(0.044, 0.0035, 0.026, ['#b5705a', '#c98a70', '#a45c48'][i % 3]!, { at: [(chance(i + 500) - 0.5) * 0.15, 0.016 + i * 0.0011, (chance(i + 540) - 0.5) * 0.13], turn: [(chance(i) - 0.5) * 0.7, i * 1.3, (chance(i + 5) - 0.5) * 0.7] })), ...range(40, (i) => ball(0.0028, '#f2e2b4', { at: [(chance(i + 600) - 0.5) * 0.15, 0.052, (chance(i + 640) - 0.5) * 0.13] }, 4)),
  ...range(5, (i) => rod(0.017, 0.017, 0.003, '#a9c95a', { at: [0.1 * Math.cos(i * 1.25), 0.03, 0.1 * Math.sin(i * 1.25)], turn: [0.3, i, 0.3] }, 12)), ...range(9, (i) => rod(0.0025, 0.0025, 0.02, '#cf3f2c', { at: [(chance(i + 700) - 0.5) * 0.12, 0.054, (chance(i + 720) - 0.5) * 0.1], turn: [1.5, i, 0] }, 5)), ...side(125), ...dip('#7a4a1f'),
]
/** Flat noodles in clear broth under slices of beef and spring onion. */
const beefNoodles = () => [
  ...bowl(0.115, 0.085), turned([[0, 0.068], [0.103, 0.068]], '#c08a4c', { surface: 'broth' }, 28), ...range(26, (i) => box(0.075, 0.0025, 0.007, '#f6f0e2', { at: [(chance(i + 40) - 0.5) * 0.09, 0.068 + chance(i + 80) * 0.005, (chance(i + 120) - 0.5) * 0.1], turn: [(chance(i) - 0.5) * 0.3, i * 0.9, (chance(i + 7) - 0.5) * 0.3] })),
  ...range(9, (i) => rod(0.024, 0.022, 0.003, ['#a5604a', '#c07a62', '#8a4a38'][i % 3]!, { at: [Math.cos(i * 1.4) * 0.045, 0.076 + i * 0.0012, Math.sin(i * 1.4) * 0.045], turn: [0.25, i, 0.2], scale: [1.3, 1, 0.8] }, 9)), ...range(34, (i) => ring(0.0035, 0.0012, i % 3 ? '#5da03c' : '#a8cc6a', { at: [(chance(i + 200) - 0.5) * 0.14, 0.084, (chance(i + 230) - 0.5) * 0.14], turn: [Math.PI / 2, 0, 0] }, 7)),
  ...side(205), ...move([plate(0.06), ...range(4, (i) => ball(0.014, '#8fb443', { at: [Math.cos(i * 1.6) * 0.025, 0.016, Math.sin(i * 1.6) * 0.025], scale: [1, 0.7, 0.6] }, 7)), ...range(5, (i) => rod(0.003, 0.003, 0.012, '#d3382a', { at: [0.02 * Math.cos(i), 0.022, 0.02 * Math.sin(i * 2)], turn: [1.4, i, 0] }, 5))], { at: [-0.02, 0, 0.2] }),
]
/** Grilled pork in sweet and sour sauce, a plate of noodles, a plate of herbs. */
const grilledPork = () => [
  ...bowl(0.1, 0.066), turned([[0, 0.05], [0.088, 0.05]], '#b5702c', { surface: 'broth' }, 26), ...range(6, (i) => rod(0.023, 0.023, 0.014, i % 2 ? '#7a3a1e' : '#94502a', { at: [Math.cos(i * 1.05) * 0.05, 0.055, Math.sin(i * 1.05) * 0.05], turn: [0.15, i, 0.2] }, 11)), ...range(7, (i) => box(0.045, 0.006, 0.028, i % 2 ? '#a85a30' : '#c98a52', { at: [(chance(i + 11) - 0.5) * 0.08, 0.062 + i * 0.002, (chance(i + 17) - 0.5) * 0.08], turn: [0.2, i * 1.2, 0.15] })), ...range(8, (i) => rod(0.012, 0.012, 0.002, i % 2 ? '#e8823a' : '#dbe8b8', { at: [(chance(i + 31) - 0.5) * 0.14, 0.056, (chance(i + 37) - 0.5) * 0.14] }, 9)),
  ...move([plate(0.115), ...range(60, (i) => ring(0.024 + chance(i) * 0.025, 0.0024, '#f7f3e8', { at: [(chance(i + 40) - 0.5) * 0.09, 0.018 + chance(i + 80) * 0.028, (chance(i + 120) - 0.5) * 0.09], turn: [Math.PI / 2 + (chance(i + 7) - 0.5) * 0.7, (chance(i + 17) - 0.5) * 0.7, 0] }, 12, 4.4))], { at: [0.03, 0, -0.25] }), ...side(225, 0.24),
]
/** Dark rice porridge with pork, an egg and herbs. */
const porridge = () => [
  ...bowl(0.105, 0.075, '#7a4a2a'), turned([[0, 0.06], [0.094, 0.06]], '#8a7460', { surface: 'broth' }, 26), ...range(30, (i) => ball(0.0045, '#cdbda4', { at: [(chance(i + 300) - 0.5) * 0.15, 0.061, (chance(i + 330) - 0.5) * 0.15], scale: [1.6, 0.8, 1] }, 5)), ...range(6, (i) => soft(0.03, 0.012, 0.022, i % 2 ? '#a8705a' : '#c79a84', { at: [Math.cos(i * 1.3) * 0.045, 0.066, Math.sin(i * 1.3) * 0.045], turn: [0.1, i, 0.1] })),
  rod(0.024, 0.026, 0.008, '#fbf6ea', { at: [0.01, 0.068, 0.02] }, 16), ball(0.015, '#f0a52c', { at: [0.01, 0.071, 0.02], scale: [1, 0.55, 1] }, 10), ...range(22, (i) => box(0.012, 0.0015, 0.004, i % 3 ? '#4d8a34' : '#6b3a5a', { at: [(chance(i + 400) - 0.5) * 0.13, 0.069, (chance(i + 430) - 0.5) * 0.13], turn: [0, i, 0.1] })), ...side(245), ...dip('#4a2f1c'),
]
/** Meat stewed in a big pan, with steamed maize and herbs next to it. */
const stew = () => [
  ...bowl(0.12, 0.08, '#7a4a2a'), turned([[0, 0.064], [0.107, 0.064]], '#8f5528', { surface: 'broth' }, 28), ...range(16, (i) => soft(0.034, 0.018, 0.026, ['#7a4630', '#9a6448', '#b98a6c', '#693a28'][i % 4]!, { at: [Math.cos(i * 2.4) * 0.085 * Math.sqrt((i + 1) / 17), 0.068 + chance(i) * 0.008, Math.sin(i * 2.4) * 0.085 * Math.sqrt((i + 1) / 17)], turn: [chance(i), i, chance(i + 3)] })), ...herbs(9, 0.12, 260).map((piece) => piece.translate(0, 0.055, 0)),
  ...move([...bowl(0.08, 0.05), ...range(60, (i) => ball(0.007, i % 3 ? '#efcf72' : '#e2b850', { at: [(chance(i + 500) - 0.5) * 0.12, 0.046 + chance(i + 530) * 0.022, (chance(i + 560) - 0.5) * 0.12] }, 5))], { at: [0.02, 0, -0.24] }), ...dip('#7a1f14', -0.1, 0.18),
]
/** Sticky rice baked in bamboo, meat on sticks, and salt with sesame. */
const bambooRice = () => [
  plate(0.15), ...range(3, (i) => move([rod(0.019, 0.019, 0.2, '#f6f1e2', { turn: [Math.PI / 2, 0, 0] }, 12), rod(0.026, 0.026, 0.11, i % 2 ? '#8f9a50' : '#a8965a', { at: [0, 0, -0.06], turn: [Math.PI / 2, 0, 0], surface: 'trunk' }, 12)], { at: [-0.06 + i * 0.058, 0.042, 0], turn: [0, 0.1 - i * 0.08, 0] })).flat(),
  ...move([plate(0.12), ...range(4, (i) => [rod(0.003, 0.003, 0.22, '#c9a56a', { at: [-0.05 + i * 0.034, 0.034, 0], turn: [Math.PI / 2, 0, 0] }, 5), ...range(5, (k) => soft(0.026, 0.02, 0.026, (i + k) % 2 ? '#8f4a28' : '#b0683a', { at: [-0.05 + i * 0.034, 0.034, -0.06 + k * 0.03] }))]).flat()], { at: [0.02, 0, -0.26] }), ...move([...bowl(0.04, 0.025), turned([[0, 0.02], [0.034, 0.02]], '#cdb98c', { surface: 'concrete' }, 14)], { at: [-0.13, 0, 0.17] }), ...side(262, 0.25),
]
/** A pot over a flame, slices of salmon and greens next to it. */
const salmonPot = () => [
  rod(0.075, 0.09, 0.05, '#3a3f42', { at: [0, 0.025, 0] }, 16), rod(0.05, 0.05, 0.012, '#ff8a3a', { at: [0, 0.055, 0], surface: 'lamp' }, 12), turned([[0.09, 0.07], [0.14, 0.08], [0.15, 0.16], [0.142, 0.16], [0.13, 0.09], [0, 0.088]], '#b9c0c2', { surface: 'steel' }, 28), turned([[0, 0.142], [0.14, 0.142]], '#c9652a', { surface: 'broth' }, 28), ...range(9, (i) => soft(0.032, 0.012, 0.024, i % 3 ? '#e59468' : '#f2ede0', { at: [Math.cos(i * 2.4) * 0.08, 0.146, Math.sin(i * 2.4) * 0.08], turn: [0.1, i, 0] })), ...herbs(9, 0.16, 280).map((piece) => piece.translate(0, 0.13, 0)),
  ...move([plate(0.11), ...range(9, (i) => soft(0.075, 0.008, 0.03, i % 2 ? '#f08a5a' : '#f7a274', { at: [0.05 * Math.cos(i * 0.7), 0.024 + i * 0.002, 0.05 * Math.sin(i * 0.7)], turn: [0.12, -i * 0.7, 0.1] }))], { at: [0.03, 0, -0.27] }), ...side(290, 0.27),
]
/** Round noodles in red broth with beef shank, a slice of pork sausage and lemon grass oil. */
const spicyBeef = () => [
  ...noodles().slice(0, 2), turned([[0, 0.066], [0.095, 0.066]], '#b5481f', { surface: 'broth' }, 28), ...range(30, (i) => ring(0.022 + chance(i) * 0.03, 0.0034, '#f6f0e2', { at: [(chance(i + 40) - 0.5) * 0.085, 0.065 + chance(i + 80) * 0.006, (chance(i + 120) - 0.5) * 0.085], turn: [Math.PI / 2 + (chance(i) - 0.5) * 0.4, 0, 0] }, 14)),
  ...range(6, (i) => rod(0.025, 0.024, 0.004, ['#8a4a38', '#a5604a', '#96523e'][i % 3]!, { at: [Math.cos(i * 1.2) * 0.046, 0.077 + i * 0.001, Math.sin(i * 1.2) * 0.046], turn: [0.2, i, 0.2], scale: [1.2, 1, 0.8] }, 10)), rod(0.024, 0.024, 0.009, '#e3b9a2', { at: [0.012, 0.085, 0.006], turn: [0.15, 0, 0.1] }, 14), ...range(10, (i) => ring(0.008, 0.0012, i % 2 ? '#e9e2ee' : '#5da03c', { at: [(chance(i + 210) - 0.5) * 0.12, 0.084, (chance(i + 240) - 0.5) * 0.12], turn: [Math.PI / 2, 0, 0] }, 10)),
  ...side(305), ...dip('#8a1f14'),
]
/** Cold rice under tiny clams, herbs, peanuts and crisp pork skin, with hot clam broth in a second bowl. */
const clamRice = () => [
  ...bowl(0.105, 0.07), turned([[0, 0.062], [0.05, 0.06], [0.092, 0.048]], '#f7f3e6', { surface: 'concrete' }, 24), ...range(60, (i) => { const a = i * 2.4, out = 0.045 * Math.sqrt(chance(i)); return ball(0.0055, ['#d9b48a', '#b98a5e', '#c9a070'][i % 3]!, { at: [Math.cos(a) * out - 0.022, 0.066 + chance(i + 5) * 0.004, Math.sin(a) * out - 0.018], scale: [1.4, 0.7, 1] }, 5) }),
  ...range(26, (i) => rod(0.0018, 0.0018, 0.04, i % 3 ? '#6da344' : '#c9d9a0', { at: [0.034 + (chance(i) - 0.5) * 0.05, 0.068, -0.02 + (chance(i + 8) - 0.5) * 0.06], turn: [1.5, i, 0.2] }, 4)), ...range(12, (i) => ball(0.0058, '#d99a52', { at: [(chance(i + 70) - 0.5) * 0.06, 0.07, 0.044 + (chance(i + 76) - 0.5) * 0.03], scale: [1, 0.8, 0.7] }, 6)), ...range(7, (i) => box(0.017, 0.007, 0.012, '#f0d59a', { at: [-0.045 + (chance(i + 90) - 0.5) * 0.04, 0.07, 0.036 + (chance(i + 96) - 0.5) * 0.03], turn: [chance(i), i, 0.3] })),
  ...move([...bowl(0.06, 0.05), turned([[0, 0.04], [0.053, 0.04]], '#d8cda8', { surface: 'broth' }, 20)], { at: [-0.02, 0, -0.2] }), ...side(325, 0.23), ...dip('#6a3f2a', 0.14, -0.13),
]
/** Wide yellow noodles in hardly any broth, with shrimps, pork, peanuts and a toasted rice cracker. */
const quangNoodles = () => [
  ...bowl(0.112, 0.078), turned([[0, 0.05], [0.09, 0.05]], '#c9822a', { surface: 'broth' }, 26), ...range(44, (i) => box(0.085, 0.003, 0.0105, i % 3 ? '#f2d98a' : '#f6ecd0', { at: [(chance(i + 40) - 0.5) * 0.085, 0.056 + chance(i + 80) * 0.018, (chance(i + 120) - 0.5) * 0.09], turn: [(chance(i) - 0.5) * 0.6, i * 0.9, (chance(i + 7) - 0.5) * 0.5] })),
  ...range(4, (i) => { const a = i * 1.5 + 0.4; return range(5, (k) => capsule(0.0088 - k * 0.0009, 0.009, k % 2 ? '#ee9a6a' : '#e27a48', { at: [Math.cos(a) * 0.045 + Math.cos(a + k * 0.55) * 0.017, 0.082, Math.sin(a) * 0.045 + Math.sin(a + k * 0.55) * 0.017], turn: [0, -a - k * 0.55, Math.PI / 2] })) }).flat(), ...range(6, (i) => soft(0.034, 0.008, 0.022, i % 2 ? '#c98a6a' : '#b5704f', { at: [(chance(i + 31) - 0.5) * 0.08, 0.081 + i * 0.001, (chance(i + 37) - 0.5) * 0.08], turn: [0.15, i * 1.3, 0.1] })),
  ...range(16, (i) => ball(0.0052, i % 2 ? '#d9a05a' : '#c98a42', { at: [(chance(i + 61) - 0.5) * 0.12, 0.086, (chance(i + 67) - 0.5) * 0.12], scale: [1, 0.8, 0.7] }, 6)), ...range(18, (i) => ring(0.0035, 0.0012, i % 3 ? '#5da03c' : '#a8cc6a', { at: [(chance(i + 200) - 0.5) * 0.13, 0.087, (chance(i + 230) - 0.5) * 0.13], turn: [Math.PI / 2, 0, 0] }, 7)),
  ...move([turned([[0, 0.004], [0.05, 0.007], [0.095, 0.002], [0.1, 0.01], [0.05, 0.011], [0, 0.008]], '#d9b06a', {}, 15), ...range(40, (i) => { const a = i * 2.4, out = 0.092 * Math.sqrt(chance(i + 5)); return ball(0.0022, i % 3 ? '#3a2c1c' : '#f3dfae', { at: [Math.cos(a) * out, 0.012, Math.sin(a) * out] }, 4) })], { at: [-0.04, 0.012, 0.23], turn: [0.06, 0, 0.09] }), ...side(345), ...dip('#7a3a1a', -0.14, -0.12),
]
/** Slices of pork with skin on both ends, soft rice sheets, a hill of herbs, and strong fish sauce. */
const porkRolls = () => [
  plate(0.13), ...range(12, (i) => { const row = i % 2 ? 0.034 : -0.034, z = -0.075 + Math.floor(i / 2) * 0.03, at = (x: number, y: number): Vec3 => [row + x, 0.018 + Math.floor(i / 2) * 0.0015 + y, z]; return [box(0.056, 0.0035, 0.026, '#e3c1a8', { at: at(0, 0), turn: [0.28, 0, 0] }), box(0.056, 0.0037, 0.007, '#f4ead8', { at: at(0, 0.0004), turn: [0.28, 0, 0] }), ...[-1, 1].map((k) => box(0.0035, 0.0045, 0.0265, '#c98f5a', { at: at(k * 0.028, 0), turn: [0.28, 0, 0] }))] }).flat(),
  ...move([plate(0.115), ...range(9, (i) => rod(0.1, 0.1, 0.0011, i % 2 ? '#f6f2e6' : '#efe9d8', { at: [chance(i) * 0.008, 0.013 + i * 0.0016, chance(i + 4) * 0.008] }, 26))], { at: [-0.02, 0, 0.25] }), ...move([plate(0.12), ...herbs(34, 0.15, 365), ...range(6, (i) => rod(0.013, 0.013, 0.003, i % 2 ? '#cfe0a4' : '#f0e2a0', { at: [(chance(i + 81) - 0.5) * 0.14, 0.046, (chance(i + 87) - 0.5) * 0.14], turn: [0.3, i, 0.2] }, 12))], { at: [0.02, 0, -0.26] }), ...dip('#6a4636', -0.15, -0.09), ...dip('#6a4636', -0.15, 0.09),
]
/** Thick brown noodles almost without broth, with slices of pork, crisp squares and herbs. */
const caoLau = () => [
  ...bowl(0.112, 0.074), turned([[0, 0.044], [0.086, 0.044]], '#7a4520', { surface: 'broth' }, 26), ...range(46, (i) => capsule(0.0036, 0.075, i % 3 ? '#cfae78' : '#dcc08e', { at: [(chance(i + 40) - 0.5) * 0.085, 0.052 + chance(i + 80) * 0.019, (chance(i + 120) - 0.5) * 0.09], turn: [Math.PI / 2 + (chance(i) - 0.5) * 0.5, i * 0.9, (chance(i + 7) - 0.5) * 0.4] })),
  ...range(6, (i) => { const a = i * 0.42 - 1; return soft(0.052, 0.007, 0.03, i % 2 ? '#a8583a' : '#8f4430', { at: [Math.cos(a) * 0.045, 0.08 + i * 0.0015, Math.sin(a) * 0.045], turn: [0.16, -a, 0.12] }) }), ...range(13, (i) => box(0.016, 0.009, 0.015, i % 2 ? '#dba347' : '#eabf68', { at: [-0.04 + (chance(i + 60) - 0.5) * 0.045, 0.082 + chance(i) * 0.006, 0.02 + (chance(i + 66) - 0.5) * 0.05], turn: [chance(i), i, chance(i + 2)] })),
  ...herbs(10, 0.05, 390).map((piece) => piece.translate(-0.02, 0.066, -0.05)), ...side(400), ...dip('#8a4a1c'),
]
/** Rice yellow from turmeric, torn chicken with onion and herbs, a bowl of clear broth. */
const chickenRice = () => [
  ...move([plate(0.15)], {}), turned([[0, 0.052], [0.035, 0.046], [0.07, 0.026], [0.085, 0.008]], '#ecc24a', { at: [-0.035, 0, 0], surface: 'concrete' }, 24), ...range(70, (i) => { const a = i * 2.4, out = 0.075 * Math.sqrt((i + 0.5) / 70); return capsule(0.0026, 0.005, i % 3 ? '#f2cd5c' : '#e2b33a', { at: [-0.035 + Math.cos(a) * out, 0.054 - (out / 0.085) ** 2 * 0.036, Math.sin(a) * out], turn: [Math.PI / 2, a * 1.7, 0.3] }) }),
  ...range(26, (i) => soft(0.042, 0.007, 0.011, ['#f0dcb4', '#e6c98e', '#f6ead0'][i % 3]!, { at: [0.068 + (chance(i + 11) - 0.5) * 0.07, 0.016 + chance(i + 17) * 0.026, (chance(i + 23) - 0.5) * 0.13], turn: [(chance(i) - 0.5) * 0.7, i * 1.3, (chance(i + 4) - 0.5) * 0.7] })), ...range(12, (i) => ring(0.013, 0.0016, i % 2 ? '#f4eef2' : '#d9b8cc', { at: [0.068 + (chance(i + 31) - 0.5) * 0.08, 0.044, (chance(i + 37) - 0.5) * 0.12], turn: [Math.PI / 2 + 0.4, i, 0] }, 12)), ...herbs(9, 0.07, 420).map((piece) => piece.translate(0.068, 0.034, 0)),
  ...move([...bowl(0.055, 0.045), turned([[0, 0.036], [0.048, 0.036]], '#dcb868', { surface: 'broth' }, 18)], { at: [-0.1, 0, -0.21] }), ...move([plate(0.07), ...range(22, (i) => rod(0.002, 0.002, 0.045, i % 2 ? '#f2f0dc' : '#ef9a3c', { at: [(chance(i + 51) - 0.5) * 0.06, 0.016 + chance(i) * 0.012, (chance(i + 57) - 0.5) * 0.06], turn: [1.5, i, 0.2] }, 4))], { at: [0.08, 0, -0.22] }), ...dip('#b5301c', 0.16, 0.16),
]
/** Thick noodles dyed red with annatto, crab paste, meat balls and quail eggs. */
const redNoodles = () => [
  ...bowl(0.108, 0.082, '#8a3a2a'), turned([[0, 0.066], [0.097, 0.066]], '#b8492a', { surface: 'broth' }, 28),
  ...range(32, (i) => ring(0.02 + chance(i) * 0.03, 0.0036, i % 3 ? '#d9683a' : '#e58a52', { at: [(chance(i + 40) - 0.5) * 0.085, 0.065 + chance(i + 80) * 0.006, (chance(i + 120) - 0.5) * 0.085], turn: [Math.PI / 2 + (chance(i + 7) - 0.5) * 0.4, (chance(i + 17) - 0.5) * 0.4, i], scale: [1, 0.7, 1] }, 12, 4.2)),
  ...range(4, (i) => ball(0.0125, '#f6f0e2', { at: [Math.cos(i * 1.3) * 0.05, 0.078, Math.sin(i * 1.3) * 0.05], scale: [1, 0.9, 1.25] }, 10)), ...range(3, (i) => ball(0.016, '#a5623a', { at: [Math.cos(i * 1.4 + 3) * 0.045, 0.077, Math.sin(i * 1.4 + 3) * 0.045] }, 9)), ...range(5, (i) => ball(0.012, '#c8803a', { at: [(chance(i + 60) - 0.5) * 0.05, 0.075, (chance(i + 70) - 0.5) * 0.05], scale: [1.3, 0.6, 1] }, 7)),
  ...side(75),
]
/** Half a chicken from the charcoal, rice in bamboo, and salt with chilli and leaves. */
const grilledChicken = () => [
  box(0.3, 0.012, 0.22, '#4f8a3a', { at: [0, 0.006, 0], surface: 'leaves' }), ball(0.062, '#a4501f', { at: [-0.03, 0.045, 0.01], scale: [1.25, 0.62, 0.95], turn: [0, 0.4, 0.05] }, 14), ball(0.04, '#b5622a', { at: [0.05, 0.036, 0.035], scale: [1.3, 0.7, 0.9], turn: [0, -0.5, 0] }, 12), ...[-1, 1].map((k) => rod(0.009, 0.019, 0.075, '#96451b', { at: [0.075, 0.033, k * 0.045], turn: [0, k * 0.5, -1.4] }, 9)), ...range(9, (i) => ball(0.012, i % 2 ? '#5e2a12' : '#c97a34', { at: [-0.08 + chance(i) * 0.12, 0.066 + chance(i + 5) * 0.012, (chance(i + 9) - 0.5) * 0.08], scale: [1.4, 0.3, 1] }, 6)),
  ...range(3, (i) => rod(0.019, 0.019, 0.2, i === 1 ? '#efe7cf' : '#c2a866', { at: [-0.01 + i * 0.045, 0.02 + (i === 1 ? 0.004 : 0), -0.23], turn: [0, 0.12 * (i - 1), Math.PI / 2] }, 12)), ...dip('#5f7a34', -0.13, 0.17), ...move([plate(0.08), ...herbs(14, 0.1, 95)], { at: [0.1, 0, 0.19] }),
]
/** Coffee drips through a tin filter into a glass, next to a glass of tea. */
const dripCoffee = () => [
  turned([[0, 0.004], [0.026, 0.004], [0.026, 0], [0.031, 0], [0.036, 0.085], [0.034, 0.085], [0.029, 0.006]], '#dfe8ea', { surface: 'glass' }, 20), turned([[0, 0.006], [0.028, 0.006], [0.031, 0.036], [0, 0.036]], '#23120a', { surface: 'broth' }, 18),
  turned([[0, 0.088], [0.052, 0.088], [0.054, 0.093], [0.031, 0.094], [0.031, 0.135], [0.034, 0.137], [0.029, 0.137], [0.028, 0.097], [0, 0.097]], STEEL, { surface: 'steel' }, 22), turned([[0, 0.142], [0.034, 0.139], [0.036, 0.137]], STEEL, { surface: 'steel' }, 20), ball(0.006, STEEL, { at: [0, 0.147, 0], surface: 'steel' }, 8),
  plate(0.06), ...move([turned([[0, 0.004], [0.026, 0.004], [0.026, 0], [0.03, 0], [0.034, 0.09], [0.032, 0.09], [0.028, 0.006]], '#dfe8ea', { surface: 'glass' }, 18), turned([[0, 0.006], [0.027, 0.006], [0.031, 0.07], [0, 0.07]], '#a98a3a', { surface: 'broth' }, 18)], { at: [0.13, 0, 0.12] }), ...move([plate(0.04), ...range(6, (i) => ball(0.006, '#3a2014', { at: [(chance(i) - 0.5) * 0.04, 0.014, (chance(i + 8) - 0.5) * 0.04], scale: [1.4, 0.8, 1] }, 7))], { at: [-0.12, 0, 0.1] }),
]
/** Rice paper grilled over charcoal with egg, spring onions, dried beef and chilli sauce, cut in four. */
const grilledPaper = () => [
  plate(0.15, '#c9a35c'), ...range(4, (k) => { const a = k * 1.571 + 0.785, out = 0.012; return move([
    turned([[0, 0], [0.128, 0.002], [0.134, 0.007], [0.126, 0.008], [0, 0.005]], '#e2ab54', { at: [0, 0.012, 0], surface: 'concrete' }, 26)].map((disc) => { const at = disc.getAttribute('position'); for (let i = 0; i < at.count; i++) { const x = at.getX(i), z = at.getZ(i), r = Math.hypot(x, z), turn = Math.max(-0.76, Math.min(0.76, Math.atan2(z, x))); at.setX(i, Math.cos(turn) * r); at.setZ(i, Math.sin(turn) * r); at.setY(i, at.getY(i) + 0.05 * r * Math.sin(r * 60 + k) + 0.06 * r) } return disc }), { at: [Math.cos(a) * out, 0, Math.sin(a) * out], turn: [0, -a, 0] }) }).flat(),
  ...range(70, (i) => { const a = i * 2.4, out = 0.115 * Math.sqrt((i + 0.5) / 70); return rod(0.0032, 0.0032, 0.004, i % 3 ? '#5da03c' : '#8fc25a', { at: [Math.cos(a) * out, 0.022 + out * 0.07, Math.sin(a) * out], turn: [0.3, i, 0.3] }, 6) }), ...range(34, (i) => soft(0.02, 0.005, 0.009, i % 2 ? '#8f3a22' : '#f0c04a', { at: [Math.cos(i * 1.7) * 0.1 * chance(i + 5) ** 0.5, 0.026 + 0.006 * chance(i), Math.sin(i * 1.7) * 0.1 * chance(i + 5) ** 0.5], turn: [0.2, i, 0.2] })),
  ...range(5, (i) => capsule(0.0028, 0.15, i % 2 ? '#c8321e' : '#f3ead2', { at: [-0.06 + i * 0.03, 0.035, 0], turn: [Math.PI / 2, 0, 0.25] })), ...dip('#b5301c', -0.15, 0.19),
]
/** Hot soy milk in a glass, with two cream puffs. */
const soyMilk = () => [
  turned([[0, 0.004], [0.028, 0.004], [0.028, 0], [0.033, 0], [0.04, 0.12], [0.038, 0.12], [0.031, 0.006]], '#dfe8ea', { surface: 'glass' }, 20), turned([[0, 0.006], [0.031, 0.006], [0.0385, 0.106], [0, 0.106]], '#f1e8d0', {}, 20), rod(0.004, 0.004, 0.16, STEEL, { at: [0.014, 0.1, 0], turn: [0, 0, -0.18], surface: 'steel' }, 6), plate(0.062),
  ...move([plate(0.1), ...range(3, (i) => ball(0.034, ['#d99b4a', '#c98a3a', '#e0a858'][i]!, { at: [Math.cos(i * 2.1) * 0.042, 0.034, Math.sin(i * 2.1) * 0.042], scale: [1, 0.72, 1], surface: 'concrete' }, 12)), ...range(3, (i) => ball(0.012, '#f7efd8', { at: [Math.cos(i * 2.1) * 0.042, 0.058, Math.sin(i * 2.1) * 0.042], scale: [1.3, 0.5, 1.3] }, 8))], { at: [0.05, 0, -0.2] }),
]
/** Rice cakes from clay moulds, with a meat ball in its broth. */
const cakesWithMeatball = () => [...cakes().slice(0, 25), ...move([...bowl(0.075, 0.055), turned([[0, 0.042], [0.064, 0.042]], '#c07a34', { surface: 'broth' }, 20), ball(0.027, '#9a5a34', { at: [0, 0.045, 0], surface: 'concrete' }, 12), ...herbs(8, 0.08, 510).map((piece) => piece.translate(0, 0.036, 0))], { at: [0.02, 0, -0.23] }), ...side(520, 0.23)]
/** Broken rice under a grilled chop, with shredded skin, steamed egg cake, pickles and a bowl of fish sauce. */
const brokenRice = () => [
  plate(0.15), turned([[0, 0.05], [0.04, 0.045], [0.075, 0.024], [0.09, 0.008]], '#f6f1e4', { at: [-0.04, 0, 0.01], surface: 'concrete' }, 24), ...range(80, (i) => { const a = i * 2.4, out = 0.08 * Math.sqrt((i + 0.5) / 80); return capsule(0.0022, 0.002, i % 3 ? '#fbf7ec' : '#ebe3d0', { at: [-0.04 + Math.cos(a) * out, 0.052 - (out / 0.09) ** 2 * 0.036, 0.01 + Math.sin(a) * out], turn: [a, i, 0.4] }) }),
  soft(0.11, 0.016, 0.085, '#9a4a1c', { at: [0.045, 0.042, 0.035], turn: [0.1, 0.5, -0.24], surface: 'concrete' }), soft(0.07, 0.012, 0.05, '#7a3614', { at: [0.05, 0.051, 0.03], turn: [0.1, 0.8, -0.24] }), rod(0.007, 0.007, 0.09, '#e8d8b8', { at: [0.1, 0.035, 0.07], turn: [1.4, 0.6, 0.2] }, 8), ...range(12, (i) => rod(0.003, 0.003, 0.003, i % 3 ? '#5da03c' : '#8fc25a', { at: [0.02 + chance(i) * 0.06, 0.058, 0.01 + chance(i + 9) * 0.05] }, 6)),
  ...[0, 1].map((i) => soft(0.05, 0.026, 0.03, '#e0a040', { at: [0.075, 0.025, -0.05 - i * 0.032], turn: [0, 0.3, 0.1] })), ...range(26, (i) => capsule(0.0016, 0.035, i % 2 ? '#e6cfa2' : '#d8b880', { at: [0.01 + (chance(i + 3) - 0.5) * 0.06, 0.03 + chance(i + 13) * 0.014, -0.085 + (chance(i + 23) - 0.5) * 0.04], turn: [Math.PI / 2, 0, i] })), ...range(4, (i) => rod(0.02, 0.02, 0.003, i % 2 ? '#a8c878' : '#c8dc9a', { at: [-0.1 + i * 0.018, 0.024 + i * 0.002, 0.095], turn: [0.3, 0, 0.1] }, 14)), ...range(3, (i) => rod(0.02, 0.02, 0.003, '#d8432c', { at: [-0.12 + i * 0.016, 0.026, 0.06], turn: [0.3, 0, 0.1] }, 14)), ...dip('#c8762c', -0.02, -0.21),
]
/** Clear broth, thin chewy noodles, slices of pork, a prawn, fried shallots; leaves on the side. */
const southernNoodles = () => [
  ...bowl(0.106, 0.08), turned([[0, 0.063], [0.095, 0.063]], '#dcb87a', { surface: 'broth' }, 28), ...range(34, (i) => ring(0.02 + chance(i) * 0.03, 0.0022, i % 3 ? '#f4ecd8' : '#e6dabc', { at: [(chance(i + 40) - 0.5) * 0.08, 0.062 + chance(i + 80) * 0.006, (chance(i + 120) - 0.5) * 0.08], turn: [Math.PI / 2 + (chance(i + 7) - 0.5) * 0.4, (chance(i + 17) - 0.5) * 0.4, i], scale: [1, 0.7, 1] }, 12, 4.2)),
  ...range(4, (i) => soft(0.045, 0.005, 0.03, i % 2 ? '#d8a48a' : '#c98f74', { at: [-0.035 + i * 0.012, 0.074 + i * 0.002, 0.03 - i * 0.006], turn: [0.1, 0.4 + i * 0.1, 0.1] })), ...[0, 1].flatMap((i) => [ring(0.017, 0.007, '#e8794a', { at: [0.04, 0.074, -0.02 + i * 0.034], turn: [Math.PI / 2, 0, i] }, 12, 4.4), cone(0.006, 0.016, '#c84a2c', { at: [0.06, 0.075, -0.026 + i * 0.034], turn: [0, 0, 1.4] }, 6)]), ...range(18, (i) => ball(0.005, i % 2 ? '#b8762c' : '#d89a4a', { at: [(chance(i + 60) - 0.5) * 0.09, 0.07, (chance(i + 70) - 0.5) * 0.1], scale: [1.4, 0.6, 1] }, 6)), ...herbs(8, 0.05, 610).map((piece) => piece.translate(-0.01, 0.06, -0.045)), ...side(620),
]
/** Black coffee from a cloth filter, over ice, and a small glass of tea. */
const clothCoffee = () => [
  turned([[0, 0.004], [0.028, 0.004], [0.028, 0], [0.033, 0], [0.038, 0.12], [0.036, 0.12], [0.031, 0.006]], '#dfe8ea', { surface: 'glass' }, 20), turned([[0, 0.006], [0.031, 0.006], [0.0355, 0.092], [0, 0.092]], '#241108', { surface: 'broth' }, 20), ...range(5, (i) => box(0.021, 0.02, 0.022, '#e4eef0', { at: [Math.cos(i * 1.3) * 0.016, 0.094 + (i % 2) * 0.01, Math.sin(i * 1.3) * 0.016], turn: [i, i * 0.7, 0.4], surface: 'glass' })), rod(0.0025, 0.0025, 0.17, STEEL, { at: [0.012, 0.1, 0], turn: [0, 0, -0.16], surface: 'steel' }, 6), plate(0.06),
  ...move([turned([[0, 0.004], [0.026, 0.004], [0.026, 0], [0.03, 0], [0.034, 0.09], [0.032, 0.09], [0.028, 0.006]], '#dfe8ea', { surface: 'glass' }, 18), turned([[0, 0.006], [0.027, 0.006], [0.031, 0.07], [0, 0.07]], '#b88a2c', { surface: 'broth' }, 18)], { at: [0.12, 0, 0.13] }),
]
/** Bánh cống: deep fried in a ladle, a whole prawn on top. */
const prawnCakes = () => [
  plate(0.15), ...[[-0.045, 0.03], [0.045, 0.04], [0.0, -0.05]].flatMap(([x, z], i) => [turned([[0, 0], [0.03, 0], [0.036, 0.008], [0.037, 0.045], [0.03, 0.055], [0, 0.058]], ['#c98a35', '#d2963e', '#bf7f2e'][i]!, { at: [x!, 0.014, z!], surface: 'concrete' }, 16), ...range(5, (k) => { const a = i * 2 + k * 0.62; return capsule(0.0075 - k * 0.0008, 0.008, k % 2 ? '#e8804a' : '#d9642f', { at: [x! + Math.cos(a) * 0.016, 0.076, z! + Math.sin(a) * 0.016], turn: [Math.PI / 2, 0, a] }) }), ...range(6, (k) => ball(0.0045, '#e6cf6a', { at: [x! + Math.cos(k * 1.05) * 0.028, 0.068, z! + Math.sin(k * 1.05) * 0.028] }, 5))]),
  ...side(520, 0.23), ...dip('#a5642a', -0.15, 0.06),
]
/** Bún quậy: squid, fish cake and prawn cake in cloudy broth, and the bowl one has to stir oneself. */
const stirredNoodles = () => [
  ...bowl(0.112, 0.084), turned([[0, 0.067], [0.1, 0.067]], '#e6d9bb', { surface: 'broth' }, 28), ...range(30, (i) => ring(0.022 + chance(i) * 0.03, 0.0024, '#faf6ea', { at: [(chance(i + 40) - 0.5) * 0.09, 0.066 + chance(i + 80) * 0.006, (chance(i + 120) - 0.5) * 0.09], turn: [Math.PI / 2 + (chance(i) - 0.5) * 0.4, 0, 0] }, 14)),
  ...range(6, (i) => ring(0.015, 0.005, i % 2 ? '#f3e6e0' : '#e6c8c4', { at: [-0.045 + (i % 3) * 0.022, 0.078, -0.03 + Math.floor(i / 3) * 0.026], turn: [1.25, 0.3 * i, 0] }, 12)), ...range(7, (k) => capsule(0.003, 0.03, '#d9a8a4', { at: [-0.066, 0.08, 0.02 + k * 0.004], turn: [0.3, k * 0.35, 1.3] })),
  ...range(3, (i) => rod(0.022, 0.022, 0.008, '#e8a060', { at: [0.046, 0.076 + i * 0.002, -0.03 + i * 0.026], turn: [0.25, i, 0.2] }, 12)), ...range(3, (i) => rod(0.02, 0.02, 0.009, '#f0b89a', { at: [0.012, 0.077 + i * 0.002, 0.05 - i * 0.012], turn: [0.2, i, -0.2] }, 12)), ...range(26, (i) => ring(0.0035, 0.0012, i % 3 ? '#5da03c' : '#a8cc6a', { at: [(chance(i + 200) - 0.5) * 0.14, 0.083, (chance(i + 230) - 0.5) * 0.14], turn: [Math.PI / 2, 0, 0] }, 7)),
  ...dip('#c8622a', -0.02, 0.19), ...range(3, (i) => ball(0.013, i % 2 ? '#e88a2a' : '#7fa83a', { at: [0.07 + i * 0.03, 0.013, 0.2], scale: [1, 0.85, 1] }, 9)), ...side(560, -0.24),
]
/** Raw herring under onion and laksa leaves, coconut, and rice sheets to roll it in. */
const herring = () => [
  plate(0.145), ...range(22, (i) => box(0.05, 0.004, 0.02, i % 2 ? '#c98a80' : '#9fb0ba', { at: [Math.cos(i * 2.4) * 0.02 * Math.sqrt(i), 0.016 + (i % 4) * 0.003, Math.sin(i * 2.4) * 0.02 * Math.sqrt(i)], turn: [0.1 * Math.sin(i), i * 1.3, 0.1] })), ...range(12, (i) => ring(0.012, 0.0014, '#a0488a', { at: [(chance(i + 580) - 0.5) * 0.15, 0.031, (chance(i + 590) - 0.5) * 0.15], turn: [1.4, i, 0] }, 12)),
  ...range(12, (i) => ball(0.008, '#4d8a34', { at: [(chance(i + 600) - 0.5) * 0.16, 0.032, (chance(i + 610) - 0.5) * 0.16], scale: [1.8, 0.2, 0.7], turn: [0, i, 0] }, 6)), ...range(6, (i) => rod(0.0035, 0.0035, 0.004, '#d3382a', { at: [(chance(i + 620) - 0.5) * 0.12, 0.034, (chance(i + 630) - 0.5) * 0.12] }, 6)),
  ...move([plate(0.08), ...range(40, (i) => box(0.026, 0.002, 0.0025, '#fbf9f2', { at: [(chance(i + 640) - 0.5) * 0.07, 0.013 + chance(i + 660) * 0.02, (chance(i + 650) - 0.5) * 0.07], turn: [chance(i), i * 1.7, chance(i + 3)] }))], { at: [0.03, 0, 0.21] }), ...move([plate(0.11), ...range(6, (i) => rod(0.092, 0.092, 0.0012, '#f3efe2', { at: [chance(i) * 0.008, 0.013 + i * 0.0018, 0] }, 24))], { at: [-0.02, 0, -0.27] }), ...dip('#9a5a26', -0.14, 0.17),
]
/** Phở khô: thin dry noodles with minced pork and fried onions, and the broth in a bowl of its own. */
const twoBowls = () => [
  ...bowl(0.106, 0.075), ...range(46, (i) => ring(0.02 + chance(i) * 0.034, 0.0019, i % 3 ? '#f3ecd9' : '#e4d8b8', { at: [(chance(i + 40) - 0.5) * 0.085, 0.052 + chance(i + 80) * 0.022, (chance(i + 120) - 0.5) * 0.085], turn: [Math.PI / 2 + (chance(i + 7) - 0.5) * 0.6, (chance(i + 17) - 0.5) * 0.6, i], scale: [1, 0.7, 1] }, 12, 4.4)),
  ...range(34, (i) => soft(0.009, 0.007, 0.008, i % 2 ? '#a8683f' : '#8f5232', { at: [Math.cos(i * 2.4) * 0.0068 * Math.sqrt(i), 0.084 - i * 0.0002, Math.sin(i * 2.4) * 0.0068 * Math.sqrt(i)], turn: [i, i * 2, 0] })), ...range(24, (i) => ball(0.0045, i % 2 ? '#c8862c' : '#e0a850', { at: [(chance(i + 60) - 0.5) * 0.12, 0.08, (chance(i + 70) - 0.5) * 0.12], scale: [1.6, 0.6, 1] }, 6)), ...herbs(9, 0.06, 710).map((piece) => piece.translate(0.05, 0.058, 0.02)),
  ...move([...bowl(0.082, 0.062), turned([[0, 0.048], [0.071, 0.048]], '#d6ab62', { surface: 'broth' }, 26), ...range(3, (i) => ball(0.0135, '#b08a74', { at: [Math.cos(i * 2.1) * 0.03, 0.051, Math.sin(i * 2.1) * 0.03] }, 10)), ...range(16, (i) => ring(0.0034, 0.0011, i % 3 ? '#5da03c' : '#a8cc6a', { at: [(chance(i + 200) - 0.5) * 0.1, 0.0495, (chance(i + 230) - 0.5) * 0.1], turn: [Math.PI / 2, 0, 0] }, 7))], { at: [0.02, 0, -0.23] }), ...dip('#3a1c10', -0.15, 0.1), ...side(720, 0.23),
]
/** Bún mắm cua: noodles in the dark broth of fermented field crabs, with bamboo shoots and crackling. */
const darkNoodles = () => [
  ...bowl(0.11, 0.083), turned([[0, 0.066], [0.098, 0.066]], '#4a3322', { surface: 'broth' }, 28), ...range(30, (i) => ring(0.022 + chance(i) * 0.03, 0.0025, i % 3 ? '#e6dcc6' : '#cbb99a', { at: [(chance(i + 40) - 0.5) * 0.085, 0.064 + chance(i + 80) * 0.006, (chance(i + 120) - 0.5) * 0.085], turn: [Math.PI / 2 + (chance(i + 7) - 0.5) * 0.4, (chance(i + 17) - 0.5) * 0.4, i], scale: [1, 0.7, 1] }, 12, 4.2)),
  ...range(9, (i) => box(0.036, 0.004, 0.007, i % 2 ? '#d8b860' : '#c8a24a', { at: [-0.045 + (i % 3) * 0.012, 0.074 + i * 0.001, 0.02 + (i % 4) * 0.011], turn: [0.1, i * 0.6, 0.12] })), ...range(6, (i) => soft(0.03, 0.009, 0.017, i % 2 ? '#e0a04a' : '#c98434', { at: [0.034 + (i % 2) * 0.022, 0.078 + Math.floor(i / 2) * 0.004, -0.036 + Math.floor(i / 2) * 0.026], turn: [0.2, i * 0.8, 0.2], surface: 'concrete' })), ...range(18, (i) => ball(0.004, i % 2 ? '#b8762c' : '#7fa83a', { at: [(chance(i + 60) - 0.5) * 0.13, 0.071, (chance(i + 70) - 0.5) * 0.13], scale: [1.4, 0.6, 1] }, 6)),
  ...dip('#c8321e', -0.15, 0.06), ...side(740, 0.24),
]
/** Sweet potatoes out of the ashes, on a leaf. One is broken open and steams. */
const roastedPotatoes = () => [
  ball(0.17, '#4f7f36', { at: [0, 0.004, 0], scale: [1.12, 0.025, 0.72], turn: [0, 0.2, 0] }, 22), rod(0.003, 0.004, 0.38, '#8fb060', { at: [0, 0.009, 0], turn: [0, 0.2, Math.PI / 2] }, 6), ...range(8, (i) => rod(0.0015, 0.0015, 0.065, '#6d9a4a', { at: [-0.11 + i * 0.032, 0.0085, (i % 2 ? 1 : -1) * 0.045 + 0.028 - i * 0.008], turn: [Math.PI / 2, 0, (i % 2 ? 1 : -1) * 0.5] }, 4)),
  ...[[-0.06, -0.055, 0.4], [0.055, -0.06, -0.3], [-0.075, 0.045, 0.9]].flatMap(([x, z, a], i) => { const skin = ['#5c2a38', '#6a3240', '#4f2430'][i]!; return move([ball(0.029, skin, { scale: [1.75, 0.95, 1], surface: 'concrete' }, 16), ...[-1, 1].map((k) => cone(0.017, 0.045, skin, { at: [k * 0.058, 0, 0], turn: [0, 0, -k * 1.57], surface: 'concrete' }, 10)), ...range(5, (k) => ball(0.007, '#241a16', { at: [(chance(k + i * 9) - 0.5) * 0.06, 0.0255, (chance(k + 5 + i) - 0.5) * 0.016], scale: [1.8, 0.22, 1] }, 7))], { at: [x!, 0.036, z!], turn: [0, a!, 0] }) }),
  ...[-1, 1].flatMap((k) => move([ball(0.028, '#5c2a38', { at: [k * 0.03, 0, 0], scale: [1.3, 0.95, 1], surface: 'concrete' }, 16), ball(0.0265, '#f2a336', { at: [k * 0.012, 0.004, 0], scale: [0.75, 0.92, 0.96], surface: 'concrete' }, 14)], { at: [0.06 + k * 0.02, 0.034, 0.05], turn: [0, k * 0.35, k * 0.3] })),
  ...move([plate(0.045), ...range(20, (i) => ball(0.004, i % 4 ? '#efe6d0' : '#8a5a34', { at: [Math.cos(i * 2.4) * 0.005 * Math.sqrt(i), 0.014, Math.sin(i * 2.4) * 0.005 * Math.sqrt(i)] }, 5))], { at: [-0.1, 0, 0.19] }),
]
/** Duck chopped through the bone, its skin brown with honey, and the dip with seven spices. */
const duck = () => [
  plate(0.14), ...range(13, (i) => { const row = Math.floor(i / 5), x = -0.06 + (i % 5) * 0.03, z = -0.045 + row * 0.042; return [soft(0.027, 0.02, 0.05, '#d9a680', { at: [x, 0.024 + (i % 2) * 0.003, z], turn: [0.15, 0.1 * Math.sin(i), 0.1] }), soft(0.028, 0.008, 0.052, i % 3 ? '#8f4018' : '#a8521e', { at: [x, 0.037 + (i % 2) * 0.003, z], turn: [0.15, 0.1 * Math.sin(i), 0.1] }), rod(0.004, 0.005, 0.007, '#efe3cc', { at: [x, 0.024, z + 0.026], turn: [1.5, 0, 0] }, 6)] }).flat(),
  ...range(2, (i) => capsule(0.016, 0.06, '#9a4a1c', { at: [0.085, 0.03, -0.03 + i * 0.05], turn: [1.4, 0.5 - i, 0] })), ...herbs(7, 0.08, 810).map((piece) => piece.translate(-0.07, 0.016, 0.07)), ...dip('#7a3a1a', -0.14, 0.16), ...side(820, -0.25),
]
/** Rolls of steamed rice sheet, bathed in bone broth. */
const rollsInBroth = () => [
  ...bowl(0.112, 0.075), turned([[0, 0.055], [0.098, 0.055]], '#d9b878', { surface: 'broth' }, 28), ...range(6, (i) => capsule(0.014, 0.082 - Math.abs(i - 2.5) * 0.008, i % 2 ? '#f7f3e8' : '#efe8d8', { at: [-0.05 + i * 0.02, 0.06 + (i % 2) * 0.004, 0], turn: [Math.PI / 2, 0, 0.1 * Math.sin(i * 2)] })), ...range(3, (i) => rod(0.02, 0.02, 0.007, '#c98a5a', { at: [0.045, 0.072 + i * 0.002, -0.03 + i * 0.024], turn: [0.2, i, 0.15] }, 14)),
  ...range(30, (i) => ring(0.0035, 0.0012, i % 3 ? '#5da03c' : '#a8cc6a', { at: [(chance(i + 200) - 0.5) * 0.14, 0.076, (chance(i + 230) - 0.5) * 0.14], turn: [Math.PI / 2, 0, 0] }, 7)), ...range(16, (i) => ball(0.0042, i % 2 ? '#a8642a' : '#c98638', { at: [(chance(i + 60) - 0.5) * 0.1, 0.079, (chance(i + 70) - 0.5) * 0.08], scale: [1.5, 0.6, 1] }, 6)), ...dip('#b8742c', -0.15, 0.1), ...side(840, 0.24),
]
/** Chestnuts in a flat basket, a few of them already peeled. */
const chestnuts = () => [
  turned([[0, 0.008], [0.1, 0.008], [0.135, 0.03], [0.14, 0.03], [0.105, 0], [0, 0]], '#c2a062', { surface: 'weave' }, 28), ring(0.137, 0.005, '#8f6a38', { at: [0, 0.03, 0], turn: [Math.PI / 2, 0, 0] }, 28),
  ...range(34, (i) => { const r = 0.0175 * Math.sqrt(i % 24), at: [number, number, number] = [Math.cos(i * 2.4) * r, 0.024 + Math.floor(i / 24) * 0.021, Math.sin(i * 2.4) * r]; return [ball(0.0165, i % 4 ? '#5e2f1a' : '#7a4224', { at, scale: [1.08, 0.8, 1], turn: [0.3 * Math.sin(i), i, 0.2] }, 12), rod(0.0005, 0.0012, 0.018, '#e8c878', { at: [at[0], at[1] + 0.0132, at[2]], turn: [Math.PI / 2, 0, i * 1.3] }, 4)] }).flat(),
  ...range(4, (i) => ball(0.014, '#e8bf62', { at: [-0.06 + i * 0.034, 0.014, 0.19 + (i % 2) * 0.02], scale: [1.1, 0.85, 1], turn: [0, i, 0] }, 11)), ...range(6, (i) => soft(0.02, 0.003, 0.014, '#5e2f1a', { at: [-0.08 + i * 0.031, 0.004, 0.235 - (i % 3) * 0.02], turn: [0.3, i * 1.4, 0.2] })),
]
/** Lẩu thả: everything laid out in red petals of a banana flower, and the pot that is poured over it. */
const droppedPot = () => {
  const heap = (colors: readonly string[], seed: number) => range(26, (i) => box(0.034, 0.0035, 0.0045, colors[i % colors.length]!, { at: [(chance(i + seed) - 0.5) * 0.034, 0.016 + chance(i + seed + 9) * 0.014, (chance(i * 3 + seed) - 0.5) * 0.02], turn: [0, (chance(i + 5) - 0.5) * 0.9, (chance(i) - 0.5) * 0.3] }))
  const FILLS = [['#e8b83a', '#f0c850'], ['#d9482c', '#c23a28'], ['#8fae4a', '#a8c462'], ['#f2e6dc', '#e0b8ac'], ['#f6f1e4', '#ece4d0'], ['#c98a5a', '#b87444']]
  return [
    turned([[0, 0.004], [0.16, 0.004], [0.185, 0.02], [0.19, 0.02], [0.165, 0], [0, 0]], '#c2a062', { surface: 'weave' }, 32),
    ...FILLS.flatMap((colors, i) => { const a = (i / 6) * Math.PI * 2; return move([ball(0.05, i % 2 ? '#7a2440' : '#8c2c4a', { at: [0, 0.014, 0], scale: [1.16, 0.22, 0.62] }, 14), ball(0.046, '#d8a0b0', { at: [0, 0.017, 0], scale: [1.12, 0.2, 0.56] }, 12), ...heap(colors, i * 40)], { at: [Math.cos(a) * 0.108, 0, Math.sin(a) * 0.108], turn: [0, -a, 0] }) }), ...move(bowl(0.046, 0.034), { at: [0, 0, 0] }), turned([[0, 0.026], [0.038, 0.026]], '#b0562c', { at: [0, 0, 0], surface: 'broth' }, 16),
    ...move([...bowl(0.1, 0.078, '#a8452f'), turned([[0, 0.062], [0.088, 0.062]], '#d98a3a', { surface: 'broth' }, 26), ...range(9, (i) => ball(0.014, i % 2 ? '#c23a28' : '#e0a040', { at: [(chance(i + 300) - 0.5) * 0.12, 0.063, (chance(i + 310) - 0.5) * 0.12], scale: [1, 0.3, 1] }, 9)), ...herbs(6, 0.1, 860).map((piece) => piece.translate(0, 0.05, 0))], { at: [0.02, 0, 0.3] }),
  ]
}
/** Small silvery fish, cured in lime and tossed with onion, herbs and roasted rice. */
const whitebait = () => [
  plate(0.145), ...range(34, (i) => { const r = 0.0165 * Math.sqrt(i); return ball(0.014, i % 3 ? '#efe2dc' : '#d8c2bc', { at: [Math.cos(i * 2.4) * r, 0.03 - r * 0.14 + (i % 3) * 0.002, Math.sin(i * 2.4) * r], scale: [1.9, 0.34, 0.62], turn: [0.14 * Math.sin(i), i * 1.3, 0.12] }, 8) }), ...range(14, (i) => ring(0.013, 0.0014, i % 2 ? '#f4eef2' : '#b05a92', { at: [(chance(i + 580) - 0.5) * 0.15, 0.036, (chance(i + 590) - 0.5) * 0.15], turn: [1.35, i, 0] }, 12)),
  ...range(40, (i) => ball(0.0032, '#c8954a', { at: [(chance(i + 630) - 0.5) * 0.16, 0.037, (chance(i + 640) - 0.5) * 0.16] }, 4)), ...herbs(8, 0.13, 880).map((piece) => piece.translate(0, 0.02, 0)), ...dip('#a8602c', -0.14, 0.17), ...move([plate(0.11), ...range(6, (i) => rod(0.092, 0.092, 0.0012, '#f3efe2', { at: [chance(i) * 0.008, 0.013 + i * 0.0018, 0] }, 24))], { at: [-0.02, 0, -0.27] }), ...side(890, 0.26).map((piece) => piece.translate(0.1, 0, 0)),
]
/** A dragon fruit cut lengthwise, white with a thousand seeds, and a whole one beside it. */
const dragonFruit = () => {
  const scales = (i: number) => cone(0.012, 0.05, i % 2 ? '#9ab84e' : '#e0587f', { at: [Math.cos(i * 2.4) * 0.047, 0.05 + 0.03 * Math.sin(i * 1.7), Math.sin(i * 2.4) * 0.047 + (i % 5 - 2) * 0.016], turn: [Math.sin(i * 2.4) * 1.1, 0, -Math.cos(i * 2.4) * 1.1] }, 4)
  return [
    plate(0.15), ...[-1, 1].flatMap((k) => move([turned([[0, -0.036], [0.022, -0.033], [0.038, -0.022], [0.047, -0.006], [0.049, 0.008], [0.0475, 0.0125], [0.0455, 0.013]], '#d32e68', { scale: [0.94, 1, 1.36] }, 30), turned([[0.0457, 0.0128], [0.03, 0.0142], [0, 0.0148]].toReversed() as [number, number][], '#fbf7f2', { scale: [0.94, 1, 1.36] }, 30), ...range(90, (i) => { const r = 0.0042 * Math.sqrt(i); return ball(0.0013, '#1f1a1c', { at: [Math.cos(i * 2.4) * r, 0.0148, Math.sin(i * 2.4) * r * 1.4] }, 4) })], { at: [k * 0.055 - 0.02, 0.046, 0.02], turn: [0.1, k * 0.2, -k * 0.12] })),
    ...move([ball(0.052, '#d32e68', { at: [0, 0.052, 0], scale: [1, 0.96, 1.3] }, 18), ...range(34, scales)], { at: [0.02, 0, -0.24], turn: [0, 0.6, 0] }),
  ]
}
/** Bún cá Châu Đốc: broth yellow with turmeric, snakehead fish, and the yellow flowers of the flood. */
const fishNoodles = () => [
  ...bowl(0.13, 0.1, '#2f6a4f'), turned([[0, 0.078], [0.115, 0.078]], '#e0a628', { surface: 'broth' }, 30), ...range(24, (i) => ring(0.02 + (i % 5) * 0.013, 0.0036, '#f8f4e6', { at: [(chance(i) - 0.5) * 0.09, 0.079 + (i % 4) * 0.003, (chance(i + 9) - 0.5) * 0.09], turn: [Math.PI / 2 + (chance(i + 3) - 0.5) * 0.3, 0, 0] }, 16)),
  ...range(5, (i) => ball(0.026, i % 2 ? '#f0dca0' : '#e8c878', { at: [Math.cos(i * 1.26) * 0.055, 0.094, Math.sin(i * 1.26) * 0.055], scale: [1.35, 0.5, 0.85], turn: [0.1, i * 1.3, 0.1] }, 10)), ...range(16, (i) => ball(0.0095, i % 3 ? '#f6ca2c' : '#e8a91e', { at: [(chance(i + 70) - 0.5) * 0.13, 0.095 + chance(i) * 0.007, (chance(i + 80) - 0.5) * 0.13], scale: [1, 0.7, 0.6], turn: [0, i, 0.4] }, 7)), ...herbs(7, 0.13, 905).map((piece) => piece.translate(0, 0.08, 0)), ...side(915), ...dip('#8a5a2c'),
]
/** Bánh bò: small yellow cakes of rice flour and palm sugar, full of holes like honeycomb. */
const palmCakes = () => [
  turned([[0, 0.004], [0.14, 0.004], [0.165, 0.018], [0.17, 0.018], [0.145, 0], [0, 0]], '#c2a062', { surface: 'weave' }, 30), rod(0.14, 0.14, 0.002, '#4f8a3c', { at: [0, 0.007, 0], surface: 'leaves' }, 26),
  ...range(7, (i) => { const a = i * 1.047, r = i === 6 ? 0 : 0.088; return move([turned([[0, 0], [0.026, 0], [0.037, 0.022], [0.036, 0.034], [0.026, 0.043], [0, 0.046]], i % 2 ? '#e2a02c' : '#eab03c', {}, 18), ...range(14, (k) => ball(0.0028, '#a8681a', { at: [Math.cos(k * 2.4) * 0.0075 * Math.sqrt(k), 0.0455 - k * 0.00035, Math.sin(k * 2.4) * 0.0075 * Math.sqrt(k)], scale: [1, 0.4, 1] }, 5))], { at: [Math.cos(a) * r, 0.008 + (i === 6 ? 0.03 : 0), Math.sin(a) * r] }) }).flat(),
  ...move([...bowl(0.05, 0.04), turned([[0, 0.032], [0.042, 0.032]], '#f6f1e4', { surface: 'broth' }, 18)], { at: [0.02, 0, 0.235] }), ...move(range(3, (i) => rod(0.034, 0.034, 0.026, ['#b8742c', '#c98a3a', '#a8641f'][i]!, { at: [i * 0.05 - 0.05, 0.013 + (i === 1 ? 0.01 : 0), i === 1 ? 0.04 : 0] }, 20)), { at: [0, 0, -0.24] }),
]
/** Canh chua of little fish with a heap of yellow flowers beside it. */
const floodSoup = () => [
  ...bowl(0.14, 0.095, '#a8452f'), turned([[0, 0.074], [0.125, 0.074]], '#d8862e', { surface: 'broth' }, 30), ...range(11, (i) => { const a = i * 2.4, r = 0.03 * Math.sqrt(i); return ball(0.016, i % 2 ? '#c3ccc8' : '#a4b2ae', { at: [Math.cos(a) * r, 0.078, Math.sin(a) * r], scale: [2.2, 0.55, 0.8], turn: [0, i * 1.1, 0] }, 9) }), ...range(20, (i) => ball(0.0095, i % 3 ? '#f6ca2c' : '#e8a91e', { at: [(chance(i + 170) - 0.5) * 0.17, 0.081, (chance(i + 180) - 0.5) * 0.17], scale: [1, 0.7, 0.6], turn: [0, i, 0.4] }, 7)), ...range(3, (i) => ball(0.026, '#d8432c', { at: [Math.cos(i * 2.1) * 0.07, 0.079, Math.sin(i * 2.1) * 0.07], scale: [1, 0.35, 0.7] }, 9)), ...herbs(6, 0.14, 925).map((piece) => piece.translate(0, 0.07, 0)),
  ...move([turned([[0, 0.004], [0.09, 0.004], [0.11, 0.03], [0.115, 0.03], [0.095, 0], [0, 0]], '#c2a062', { surface: 'weave' }, 24), ...range(80, (i) => { const r = 0.0098 * Math.sqrt(i); return ball(0.0105, i % 3 ? '#f6ca2c' : '#e8a91e', { at: [Math.cos(i * 2.4) * r, 0.042 - r * 0.22, Math.sin(i * 2.4) * r], scale: [1, 0.75, 0.6], turn: [0.3, i * 1.7, 0.4] }, 6) })], { at: [0.02, 0, -0.27] }), ...dip('#8a4a24', -0.13, 0.19),
]
const MEALS: Record<string, () => BufferGeometry[]> = { 'bun-ca': fishNoodles, 'banh-bo': palmCakes, 'canh-dien-dien': floodSoup, 'lau-tha': droppedPot, 'goi-ca-mai': whitebait, 'thanh-long': dragonFruit, 'vit-quay': duck, 'banh-cuon-canh': rollsInBroth, 'hat-de': chestnuts, 'pho-kho': twoBowls, 'bun-mam-cua': darkNoodles, 'khoai-nuong': roastedPotatoes, 'bun-quay': stirredNoodles, 'goi-ca-trich': herring, 'hu-tieu-ghe': southernNoodles, 'banh-cong': prawnCakes, 'com-tam': brokenRice, 'hu-tieu': southernNoodles, 'ca-phe-vot': clothCoffee, 'banh-trang-nuong': grilledPaper, 'sua-dau-nanh': soyMilk, 'banh-can-xiu-mai': cakesWithMeatball, 'bun-do': redNoodles, 'ga-nuong': grilledChicken, 'ca-phe-phin': dripCoffee, 'bun-cha-ca': noodles, 'nem-nuong': sausages, 'banh-can': cakes, 'cha-muc': cuttlefish, 'bun-be-be': mantis, 'com-chay': riceCrust, 'de-nui': goat, 'pho-bo': beefNoodles, 'bun-cha': grilledPork, 'chao-au-tau': porridge, 'thang-co': stew, 'bun-bo': spicyBeef, 'com-hen': clamRice, 'mi-quang': quangNoodles, 'cao-lau': caoLau, 'com-ga': chickenRice, 'banh-trang-cuon': porkRolls, 'com-lam': bambooRice, 'ca-hoi': salmonPot }
/** A dish as it comes to the table, in front of someone who looks towards +x. */
export const meal = (foodId: string) => (MEALS[foodId] ?? noodles)()
