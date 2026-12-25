import { PLAYER } from '@/shared/config/player'
import { easeShare } from '@/shared/lib/math'
import type { Vec3 } from '@/shared/lib/world'
import type { CharacterWorld } from '@/entities/physics'

export interface WalkInput {
  /** Wanted direction on the ground in world axes. Length 0 to 1. */
  x: number
  z: number
  run: boolean
  jump: boolean
}

export interface Walker {
  readonly feet: Vec3
  readonly grounded: boolean
  readonly speed: number
  /** Last dry place the player stood on. */
  readonly safe: Vec3
  readonly drowning: boolean
  step(input: WalkInput, delta: number): void
  placeAt(position: Vec3): void
}

const SUBSTEP = 1 / 60, TOUCH = 0.1, JUMP_SPEED = Math.sqrt(2 * PLAYER.gravity * PLAYER.jumpHeight)
/** A jump still counts this long after walking off an edge, or when pressed this long before landing. */
const COYOTE = 0.1, BUFFER = 0.12

export function createWalker(world: CharacterWorld, start: Vec3): Walker {
  const feet: Vec3 = [...start], safe: Vec3 = [...start]
  let vx = 0, vy = 0, vz = 0, grounded = false, sinceGround = Infinity, sinceJump = Infinity, sinceSafe = 0

  function substep(input: WalkInput, dt: number) {
    const wading = feet[1] < -0.3, top = (input.run ? PLAYER.runSpeed : PLAYER.walkSpeed) * (wading ? 0.5 : 1)
    const share = easeShare(grounded ? 14 : 4, dt)
    vx += (input.x * top - vx) * share
    vz += (input.z * top - vz) * share

    if (sinceJump <= BUFFER && sinceGround <= COYOTE) {
      vy = JUMP_SPEED
      sinceJump = sinceGround = Infinity
    }
    // On the ground a harder push than this stops Rapier from climbing steps; its snapping handles the way down.
    // In the air, averaging the speed over the step keeps the height of a jump the same at any frame rate.
    const before = vy, standing = grounded && vy <= 0
    vy = standing ? 0 : vy - PLAYER.gravity * dt
    const wish = standing ? -TOUCH * dt : ((before + vy) / 2) * dt, result = world.move(feet, [vx * dt, wish, vz * dt])

    const rising = before > 0
    grounded = result.grounded && !rising
    if (grounded) vy = 0
    else if (rising && result.moved[1] < wish * 0.5) vy = 0         // bumped the head
    sinceGround = grounded ? 0 : sinceGround + dt
    sinceJump += dt

    if (grounded && feet[1] > PLAYER.dryHeight && (sinceSafe += dt) > 0.4) {
      sinceSafe = 0
      safe[0] = feet[0]; safe[1] = feet[1]; safe[2] = feet[2]
    }
  }

  return {
    feet,
    safe,
    get grounded() { return grounded },
    get speed() { return Math.hypot(vx, vz) },
    get drowning() { return feet[1] < -PLAYER.drownDepth },
    step(input, delta) {
      if (delta <= 0) return
      if (input.jump) sinceJump = 0
      const count = Math.ceil(delta / SUBSTEP - 1e-6)
      for (let i = 0; i < count; i++) substep(input, delta / count)
    },
    placeAt(position) {
      feet[0] = position[0]; feet[1] = position[1] + 0.05; feet[2] = position[2]
      safe[0] = position[0]; safe[1] = position[1]; safe[2] = position[2]
      vx = vy = vz = sinceSafe = 0
      sinceGround = sinceJump = Infinity
    },
  }
}
