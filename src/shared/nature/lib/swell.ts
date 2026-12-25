import { smoothstep } from '@/shared/lib/math'
import { GRAVITY, TILES, wavesOf } from './ocean'
import { currentPlace } from './place'

/** The long waves of the picture in shaders/ocean.ts, worked out for single places: for boats and swimmers. */
const TURN = Math.PI * 2, waves = TILES.slice(0, 2).flatMap((tile, i) => wavesOf(tile, 77 + i * 1311).map(({ x, y, z, w }) => {
  const kx = (x / tile.size) * TURN, kz = (y / tile.size) * TURN
  return { kx, kz, high: z, start: w, omega: Math.sqrt(GRAVITY * Math.hypot(kx, kz)) }
}).filter(({ high }) => high > 0.004))

/** Height of the open sea above still water. */
export function swellAt(x: number, z: number, time: number): number {
  let sum = 0
  for (const { kx, kz, high, start, omega } of waves) sum += high * Math.cos(kx * x + kz * z - omega * time + start)
  const { calm, offShore } = currentPlace()
  return sum * calm * (smoothstep(4, 45, offShore(x, z)) + 0.08)
}
