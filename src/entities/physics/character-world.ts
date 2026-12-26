import RAPIER from '@dimforge/rapier3d-compat'
import { Euler, Quaternion } from 'three'
import { PLAYER } from '@/shared/config/player'
import { clamp } from '@/shared/lib/math'
import { beyond, type Vec3, type WorldShape } from '@/shared/lib/world'

export interface MoveResult { grounded: boolean; moved: Vec3 }

export interface CharacterWorld {
  /** Moves the feet by `wish`, sliding along walls and climbing steps. Changes `feet` in place. */
  move(feet: Vec3, wish: Vec3): MoveResult
  /** How far a camera can go from `from` along the unit vector `direction` before it touches something. */
  clearDistance(from: Vec3, direction: Vec3, distance: number): number
  /** How far a thin line of sight reaches along the unit vector `direction`. */
  sightDistance(from: Vec3, direction: Vec3, distance: number): number
  /** How far the drawn floor lies above the feet, in metres. */
  lift(feet: Vec3): number
  /** Height of the first floor under a point, at most `reach` metres below it. */
  floor(x: number, y: number, z: number, reach: number): number | null
  /** Whether somebody could walk straight from one place on the ground to the other, as far as walls are concerned. */
  passable(from: Vec3, to: Vec3): boolean
  /** Whether something at this place stands at the edge of the world. */
  atEdge(x: number, z: number): boolean
  free(): void
}

let loading: Promise<void> | undefined
export const loadPhysics = () => (loading ??= RAPIER.init())

/** Metres above the feet up to which a floor still counts. */
const HIGHEST = 0.8
const GAP = 0.02, CAMERA_RADIUS = 0.22, HIPS = 0.78, WAIST = 0.3

/** Nothing in the world moves by itself, so physics only answers two questions: where can I walk, and what can I see. */
export function createCharacterWorld({ grounds, blocks, paving, decks, edge }: WorldShape): CharacterWorld {
  const world = new RAPIER.World({ x: 0, y: 0, z: 0 })

  for (const { positions, indices } of decks?.indices.length ? [...grounds, decks] : grounds) world.createCollider(RAPIER.ColliderDesc.trimesh(positions, indices, RAPIER.TriMeshFlags.FIX_INTERNAL_EDGES))
  const turn = new Quaternion(), euler = new Euler()
  for (const { shape, position: [x, y, z], size: [w, h, d], rotation, solid } of blocks) {
    if (solid === false) continue
    const collider = shape === 'box' ? RAPIER.ColliderDesc.cuboid(w / 2, h / 2, d / 2) : RAPIER.ColliderDesc.cylinder(h / 2, w / 2)
    world.createCollider(collider.setTranslation(x, y + h / 2, z).setRotation(turn.setFromEuler(euler.set(...(rotation ?? [0, 0, 0])))))
  }

  const floors = paving?.indices.length ? new RAPIER.World({ x: 0, y: 0, z: 0 }) : null
  floors?.createCollider(RAPIER.ColliderDesc.trimesh(paving!.positions, paving!.indices))
  floors?.step()

  const half = PLAYER.height / 2, body = world.createCollider(RAPIER.ColliderDesc.capsule(half - PLAYER.radius, PLAYER.radius))
  const controller = world.createCharacterController(GAP)
  controller.enableAutostep(PLAYER.stepHeight, 0.12, false)
  controller.enableSnapToGround(0.3)
  controller.setMaxSlopeClimbAngle((PLAYER.maxSlopeDegrees * Math.PI) / 180)
  controller.setMinSlopeSlideAngle((PLAYER.maxSlopeDegrees * Math.PI) / 180)
  world.step()                                                     // makes the colliders visible to queries

  const ray = new RAPIER.Ray({ x: 0, y: 0, z: 0 }, { x: 0, y: 0, z: 1 })
  const eye = new RAPIER.Ball(CAMERA_RADIUS), hips = new RAPIER.Ball(WAIST), upright = { x: 0, y: 0, z: 0, w: 1 }, notSelf = (other: RAPIER.Collider) => other.handle !== body.handle
  return {
    move(feet, [dx, dy, dz]) {
      body.setTranslation({ x: feet[0], y: feet[1] + half + GAP, z: feet[2] })
      if (dy > 0) controller.disableSnapToGround()
      else controller.enableSnapToGround(0.3)
      controller.computeColliderMovement(body, { x: dx, y: dy, z: dz }, undefined, undefined, notSelf)
      const { x, y, z } = controller.computedMovement()
      feet[0] = edge ? clamp(feet[0] + x, ...edge.x) : feet[0] + x
      feet[1] += y
      feet[2] = edge ? clamp(feet[2] + z, ...edge.z) : feet[2] + z
      return { grounded: controller.computedGrounded(), moved: [x, y, z] }
    },
    clearDistance([x, y, z], [dx, dy, dz], distance) {
      const hit = world.castShape({ x, y, z }, upright, { x: dx, y: dy, z: dz }, eye, 0, distance, true, undefined, undefined, body)
      return hit ? hit.time_of_impact : distance
    },
    sightDistance([x, y, z], [dx, dy, dz], distance) {
      ray.origin = { x, y, z }
      ray.dir = { x: dx, y: dy, z: dz }
      return world.castRay(ray, distance, true, undefined, undefined, body)?.timeOfImpact ?? distance
    },
    lift([x, y, z]) {
      ray.origin = { x, y: y + HIGHEST, z }
      ray.dir = { x: 0, y: -1, z: 0 }
      return HIGHEST - (floors?.castRay(ray, HIGHEST, true)?.timeOfImpact ?? HIGHEST)
    },
    floor(x, y, z, reach) {
      ray.origin = { x, y, z }
      ray.dir = { x: 0, y: -1, z: 0 }
      const hit = world.castRay(ray, reach, true, undefined, undefined, body)
      return hit ? y - hit.timeOfImpact : null
    },
    passable([ax, ay, az], [bx, by, bz]) {
      // A ball at the height of the hips: steps pass under it, fences and tables do not.
      const long = Math.hypot(bx - ax, by - ay, bz - az)
      return long < 0.01 || !world.castShape({ x: ax, y: ay + HIPS, z: az }, upright, { x: (bx - ax) / long, y: (by - ay) / long, z: (bz - az) / long }, hips, 0, long, true, undefined, undefined, body)
    },
    atEdge: (x, z) => edge !== undefined && beyond(edge, x, z, 0.5),
    free() { world.free(); floors?.free() },
  }
}

// Building a world takes a moment, and going back to the title and in again must not repeat it.
const worlds = new WeakMap<WorldShape, CharacterWorld>()

export function worldOf(shape: WorldShape): CharacterWorld {
  let world = worlds.get(shape)
  if (!world) worlds.set(shape, (world = createCharacterWorld(shape)))
  return world
}
