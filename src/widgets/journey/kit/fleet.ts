export interface Vessel {
  /** Name of a model in the plan. */
  kind: string
  x: number
  z: number
  yaw: number
  /** Half its length and width in metres. */
  half: readonly [number, number]
  /** Goes round an ellipse. Otherwise it lies at anchor. */
  round?: { rx: number; rz: number; /** Metres per second; negative the other way round. */ speed: number; start: number }
  /** Somebody rows it: a number for who it is. */
  crew?: number
  /** People sit in it, there. */
  guests?: readonly (readonly [x: number, y: number, z: number])[]
}

/** Where a boat is, and where its bow points. */
export function courseOf({ x, z, yaw, round }: Vessel, time: number): { x: number; z: number; yaw: number } {
  if (!round) return { x, z, yaw: yaw + 0.03 * Math.sin(time * 0.05 + x) }
  const { rx, rz, speed, start } = round, angle = start + (time * speed) / Math.sqrt((rx * rx + rz * rz) / 2), way = Math.sign(speed)
  return { x: x + rx * Math.cos(angle), z: z + rz * Math.sin(angle), yaw: Math.atan2(-rz * Math.cos(angle) * way, -rx * Math.sin(angle) * way) }
}
