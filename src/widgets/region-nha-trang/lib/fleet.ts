import type { Vec3 } from '@/shared/lib/world'

/** Boats of the bay. Those with a `round` follow an ellipse, the others lie at anchor and turn a little with the wind. */
export interface Vessel {
  kind: 'trawler' | 'ghe' | 'coracle'
  paint: string
  /** Colour of the wheelhouse. */
  house?: string
  x: number
  z: number
  yaw: number
  /** Half its length and width in metres. */
  half: [number, number]
  round?: { rx: number; rz: number; /** Metres per second; negative the other way round. */ speed: number; start: number }
  /** Lamps for squid: how bright it is at night. */
  lamps?: number
  crew?: number
}
const TRAWLER: [number, number] = [8, 2.3], GHE: [number, number] = [4, 1.25], ROUND: [number, number] = [1, 1]

export const FLEET: Vessel[] = [
  { kind: 'trawler', paint: '#2468a0', house: '#dfe9e6', x: -72, z: -84, yaw: 0.5, half: TRAWLER, lamps: 1 },
  { kind: 'trawler', paint: '#2f7d62', house: '#e9d9a6', x: -112, z: -128, yaw: 0.95, half: TRAWLER, lamps: 1 },
  { kind: 'trawler', paint: '#1d5b94', house: '#8fc3cf', x: 74, z: -150, yaw: 2.5, half: TRAWLER, lamps: 1 },
  { kind: 'trawler', paint: '#2468a0', house: '#dfe9e6', x: -40, z: -300, yaw: 0, half: TRAWLER, lamps: 1, round: { rx: 210, rz: 70, speed: 3, start: 0.4 } },
  { kind: 'trawler', paint: '#2f7d62', house: '#e9d9a6', x: 20, z: -560, yaw: 0, half: TRAWLER, lamps: 1, round: { rx: 400, rz: 60, speed: -3.6, start: 2.2 } },
  { kind: 'trawler', paint: '#1d5b94', house: '#8fc3cf', x: -260, z: -640, yaw: 0, half: TRAWLER, lamps: 1.4, round: { rx: 150, rz: 80, speed: 2.4, start: 4 } },
  { kind: 'ghe', paint: '#3f7f56', x: 34, z: -46, yaw: 0.35, half: GHE }, { kind: 'ghe', paint: '#2c6e91', x: -16, z: -58, yaw: 2.7, half: GHE },
  { kind: 'ghe', paint: '#2c6e91', x: 0, z: -96, yaw: 0, half: GHE, round: { rx: 105, rz: 17, speed: 2.1, start: 1 } }, { kind: 'ghe', paint: '#3f7f56', x: 330, z: -780, yaw: 0, half: GHE, round: { rx: 60, rz: 9, speed: 1.6, start: 3 } },
  { kind: 'coracle', paint: '', x: -8, z: -27, yaw: 0, half: ROUND, crew: 1, round: { rx: 9, rz: 4, speed: 0.35, start: 0 } }, { kind: 'coracle', paint: '', x: 50, z: -31, yaw: 0, half: ROUND, crew: 2, round: { rx: 6, rz: 5, speed: -0.3, start: 2 } }, { kind: 'coracle', paint: '', x: -36, z: -34, yaw: 1, half: ROUND },
  // Out at the horizon, where at night only their lamps can be seen
  ...[[-980, -980], [-760, -1240], [-430, -1060], [-90, -1500], [620, -1300], [840, -1050], [-1250, -700]].map(([x, z], i): Vessel => ({ kind: 'trawler', paint: '#1d5b94', house: '#8fc3cf', x: x!, z: z!, yaw: i * 1.3, half: TRAWLER, lamps: 3 })),
]

/** Where a boat is, and where its bow points. */
export function courseOf({ x, z, yaw, round }: Vessel, time: number): { x: number; z: number; yaw: number } {
  if (!round) return { x, z, yaw: yaw + 0.12 * Math.sin(time * 0.05 + x) }
  const { rx, rz, speed, start } = round, angle = start + (time * speed) / Math.sqrt((rx * rx + rz * rz) / 2), way = Math.sign(speed)
  return { x: x + rx * Math.cos(angle), z: z + rz * Math.sin(angle), yaw: Math.atan2(-rz * Math.cos(angle) * way, -rx * Math.sin(angle) * way) }
}

/** Lamps that the water mirrors at night. `paint` is their light at one metre. */
export interface Glint { at: Vec3; paint: Vec3 }
