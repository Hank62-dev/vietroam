import { Vector3, type Matrix4 } from 'three'
import type { Vec3 } from '@/shared/lib/world'
import type { Landmark } from './model'

/** How far one can see from a point along a unit vector, at most `distance`. */
export type Sight = (from: Vec3, direction: Vec3, distance: number) => number

const SPREAD = [-0.36, 0, 0.36]
/** A landmark smaller than this share of the picture is part of the background. */
const SMALLEST = 0.07
/** Walls stand a little outside the bounds, and the ground is uneven. */
const MARGIN = 0.8

const point = new Vector3()

/**
 * How much of a landmark a picture shows, from 0 to 1. `lens` is the camera's projection matrix times its view matrix.
 * Checks 27 points spread through the bounds: each must be inside the picture and not hidden behind something else.
 */
export function shareInView({ center, size }: Landmark['bounds'], lens: Matrix4, eye: Vec3, sight: Sight): number {
  let seen = 0, left = 1, right = -1, bottom = 1, top = -1
  for (const sx of SPREAD) for (const sy of SPREAD) for (const sz of SPREAD) {
    const x = center[0] + sx * size[0], y = center[1] + sy * size[1], z = center[2] + sz * size[2]
    const dx = x - eye[0], dy = y - eye[1], dz = z - eye[2], away = Math.hypot(dx, dy, dz)
    point.set(x, y, z).applyMatrix4(lens)
    if (point.z < -1 || point.z > 1 || Math.abs(point.x) > 1 || Math.abs(point.y) > 1 || away < 0.01) continue
    left = Math.min(left, point.x); right = Math.max(right, point.x)
    bottom = Math.min(bottom, point.y); top = Math.max(top, point.y)

    const direction: Vec3 = [dx / away, dy / away, dz / away], reach = sight(eye, direction, away)
    const inside = [0, 1, 2].every((k) => Math.abs(eye[k]! + direction[k]! * reach - center[k]!) <= size[k]! / 2 + MARGIN)
    if (inside) seen++
  }
  return Math.max(right - left, top - bottom) / 2 < SMALLEST ? 0 : seen / SPREAD.length ** 3
}
