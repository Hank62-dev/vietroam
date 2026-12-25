export interface Vessel {
  kind: 'junk' | 'sampan' | 'ghe' | 'trawler'
  x: number
  z: number
  yaw: number
  /** Half its length and width in metres. */
  half: [number, number]
  /** Goes round an ellipse. Otherwise it lies at anchor. */
  round?: { rx: number; rz: number; /** Metres per second; negative the other way round. */ speed: number; start: number }
  /** Somebody rows it: a number for who it is. */
  crew?: number
}
const JUNK: [number, number] = [7.6, 2.2], SAMPAN: [number, number] = [2.3, 0.6], GHE: [number, number] = [4, 1.25], TRAWLER: [number, number] = [8, 2.3]

/** Boats of the bay. None of them crosses the way of the ferry in route.ts. */
export const FLEET: Vessel[] = [
  { kind: 'junk', x: -4, z: -72, yaw: 0, half: JUNK, round: { rx: 34, rz: 15, speed: 1.5, start: 3.4 } }, { kind: 'junk', x: -80, z: -196, yaw: 0.7, half: JUNK }, { kind: 'junk', x: 40, z: -232, yaw: 2.6, half: JUNK },
  { kind: 'junk', x: 60, z: -440, yaw: 0, half: JUNK, round: { rx: 150, rz: 30, speed: 2, start: 1 } }, { kind: 'junk', x: -330, z: -330, yaw: 0, half: JUNK, round: { rx: 90, rz: 60, speed: 1.8, start: 4 } }, { kind: 'junk', x: -300, z: -20, yaw: 1.2, half: JUNK },
  { kind: 'trawler', x: 200, z: -196, yaw: 0.2, half: TRAWLER }, { kind: 'ghe', x: 178, z: -122, yaw: 2.2, half: GHE }, { kind: 'ghe', x: 192, z: -176.5, yaw: 0.1, half: GHE },
  { kind: 'sampan', x: 152, z: -126, yaw: 0, half: SAMPAN, crew: 1, round: { rx: 9, rz: 4, speed: 0.6, start: 0 } }, { kind: 'sampan', x: 169, z: -194, yaw: 0, half: SAMPAN, crew: 2, round: { rx: 18, rz: 6, speed: -0.6, start: 2 } }, { kind: 'sampan', x: 174.8, z: -149.5, yaw: 1.4, half: SAMPAN }, { kind: 'sampan', x: 150.6, z: -151.8, yaw: 0.05, half: SAMPAN }, { kind: 'sampan', x: 191.4, z: -152.6, yaw: 0.1, half: SAMPAN },
  { kind: 'sampan', x: 20, z: -12, yaw: 1.2, half: SAMPAN }, { kind: 'sampan', x: -14, z: 1.5, yaw: 0, half: SAMPAN, crew: 3, round: { rx: 9, rz: 5, speed: 0.5, start: 1 } },
]

/** Where a boat is, and where its bow points. */
export function courseOf({ x, z, yaw, round }: Vessel, time: number): { x: number; z: number; yaw: number } {
  if (!round) return { x, z, yaw: yaw + 0.05 * Math.sin(time * 0.05 + x) }
  const { rx, rz, speed, start } = round, angle = start + (time * speed) / Math.sqrt((rx * rx + rz * rz) / 2), way = Math.sign(speed)
  return { x: x + rx * Math.cos(angle), z: z + rz * Math.sin(angle), yaw: Math.atan2(-rz * Math.cos(angle) * way, -rx * Math.sin(angle) * way) }
}
