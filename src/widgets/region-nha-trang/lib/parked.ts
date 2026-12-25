import type { Vec3 } from '@/shared/lib/world'
import { TOWN } from './terrain'

const PAINTS = ['#b23a35', '#24466a', '#e6e1d5', '#24282c', '#4f8272', '#7d1f2c']

/** Rows of motorbikes in front of the shops, as everywhere in town. */
export const PARKED: { at: Vec3; yaw: number; paint: string }[] = [-70, -62.5, 10, 17.5, 92].flatMap((start, row) => Array.from({ length: 6 }, (_, i) => ({
  at: [start + i * 0.82 + Math.sin(i * 7 + row) * 0.06, TOWN, 55.7 + Math.sin(i * 3 + row) * 0.12] as Vec3, yaw: Math.PI + Math.sin(i * 5 + row) * 0.09, paint: PAINTS[(i * 5 + row * 3) % PAINTS.length]!,
})))
