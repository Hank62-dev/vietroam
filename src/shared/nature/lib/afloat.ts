import type { Object3D } from 'three'
import { swellAt } from './swell'

/** Lays a hull on the waves: lifted, pitched and rolled by the same swell that one sees. The bow points to +x. */
export function afloat(on: Object3D, x: number, z: number, yaw: number, [long, wide]: readonly [half: number, half: number], time: number, { roll = 0.85, seed = 0 } = {}) {
  const cos = Math.cos(yaw), sin = Math.sin(yaw), at = (ahead: number, aside: number) => swellAt(x + cos * ahead + sin * aside, z - sin * ahead + cos * aside, time), a = long * 0.7, b = wide * 0.8, bow = at(a, 0), stern = at(-a, 0), left = at(0, -b), right = at(0, b)
  on.position.set(x, (bow + stern + left + right) / 4, z)
  on.rotation.set(Math.atan2(left - right, 2 * b) * roll + 0.02 * Math.sin(time * 0.9 + seed), yaw, Math.atan2(bow - stern, 2 * a) * 0.9, 'YXZ')
}
