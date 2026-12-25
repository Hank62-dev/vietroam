import { GONDOLA } from '@/entities/cable-car'
import { box, merge, rod } from '@/shared/lib/mesh-kit'

const { width: W, length: L, height: H, hang } = GONDOLA, POST = 0.07
const FRAME = '#ffffff', FLOOR = '#6d7479', SEAT = '#b98a55'

/** White parts take on the colour of each cabin. The floor is at 0 and the front faces -z. */
export const createGondolaGeometry = () => merge([
  box(W, 0.1, L, FLOOR, { at: [0, -0.05, 0] }),
  box(W + 0.06, 0.12, L + 0.06, FRAME, { at: [0, H, 0] }), box(W * 0.7, 0.12, L * 0.7, FRAME, { at: [0, H + 0.1, 0] }),
  ...[-1, 1].flatMap((x) => [-1, 1].map((z) => box(POST, H, POST, FRAME, { at: [(x * (W - POST)) / 2, H / 2, (z * (L - POST)) / 2] }))),
  ...[-1, 1].map((x) => box(0.05, 0.6, L, FRAME, { at: [(x * W) / 2, 0.3, 0] })),
  ...[-1, 1].map((z) => box(W, 0.6, 0.05, FRAME, { at: [0, 0.3, (z * L) / 2] })),
  ...[-1, 1].map((z) => box(W - 0.2, 0.08, 0.45, SEAT, { at: [0, 0.45, z * (L / 2 - 0.27)] })),
  rod(0.05, 0.05, hang - H, FLOOR, { at: [0, (hang + H) / 2, 0] }), box(0.14, 0.2, 0.9, FLOOR, { at: [0, hang, 0] }),
])

export const createGlassGeometry = () => merge([
  ...[-1, 1].map((x) => box(0.02, H - 0.65, L - 0.1, FRAME, { at: [(x * W) / 2, 0.6 + (H - 0.65) / 2, 0] })),
  ...[-1, 1].map((z) => box(W - 0.1, H - 0.65, 0.02, FRAME, { at: [0, 0.6 + (H - 0.65) / 2, (z * L) / 2] })),
])
