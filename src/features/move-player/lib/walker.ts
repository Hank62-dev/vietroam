import { PLAYER } from '@/shared/config/player'
import { clamp, easeShare } from '@/shared/lib/math'
import type { Vec3 } from '@/shared/lib/world'
import type { CharacterWorld } from '@/entities/physics'

export interface WalkInput {
  /** Wanted direction on the ground in world axes. Length 0 to 1. */
  x: number
  z: number
  run: boolean
  jump: boolean
  /** In the water: down, and up. */
  dive?: boolean
  rise?: boolean
}

export interface Walker {
  readonly feet: Vec3
  readonly grounded: boolean
  readonly speed: number
  /** Last dry place the player stood on. */
  readonly safe: Vec3
  readonly swimming: boolean
  /** Metres per second upwards. */
  readonly climb: number
  /** Air left under water, 1 to 0. */
  readonly breath: number
  step(input: WalkInput, delta: number): void
  placeAt(position: Vec3): void
}

const SUBSTEP = 1 / 60, TOUCH = 0.1, JUMP_SPEED = Math.sqrt(2 * PLAYER.gravity * PLAYER.jumpHeight)
/** A jump still counts this long after walking off an edge, or when pressed this long before landing. */
const COYOTE = 0.1, BUFFER = 0.12
/** A floor this close below the feet carries them. */
const CLOSE = 0.07

export function createWalker(world: CharacterWorld, start: Vec3): Walker {
  /** Never inside a floor that lies a little higher than somebody thought. */
  const onTop = (at: Vec3) => { const lift = world.lift(at); return at[1] + (lift < 0.5 ? lift : 0) + 0.05 }
  const feet: Vec3 = [start[0], onTop(start), start[2]], safe: Vec3 = [...start]
  let vx = 0, vy = 0, vz = 0, grounded = false, sinceGround = Infinity, sinceJump = Infinity, sinceSafe = 0, swimming = false, breath = 1, gasping = false

  /** In deep water: the body floats, and goes down only as long as there is air. */
  function swim(input: WalkInput, dt: number) {
    const top = input.run ? PLAYER.crawlSpeed : PLAYER.swimSpeed, share = easeShare(2.6, dt), below = -PLAYER.floatDepth - feet[1]
    vx += (input.x * top - vx) * share
    vz += (input.z * top - vz) * share
    breath = clamp(breath + (below > 0.45 ? -dt / PLAYER.breathSeconds : dt / 3), 0, 1)
    if (breath <= 0) gasping = true
    else if (breath > 0.35) gasping = false
    const wish = gasping ? 1.7 : input.dive ? -1.25 : input.rise && below > 0.05 ? 1.3 : below > 0.5 ? 0.35 : clamp(below * 3, -2.5, 1.2)
    vy += (wish - vy) * easeShare(vy < -3 ? 5 : 3.2, dt)
    if (feet[1] + vy * dt < -PLAYER.deepest) vy = 0
    if (below < 0.02 && vy > 0) vy *= 0.6
    const { grounded: onFloor } = world.move(feet, [vx * dt, vy * dt, vz * dt])
    if (onFloor && vy < 0) vy = 0
    grounded = false
    if (feet[1] > -PLAYER.swimDepth + 0.1 || (onFloor && feet[1] > -PLAYER.swimDepth)) { swimming = false; breath = 1; sinceGround = 0 }
  }

  function substep(input: WalkInput, dt: number) {
    if (!swimming && feet[1] < -PLAYER.swimDepth) swimming = true
    if (swimming) return swim(input, dt)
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
    // Leaning against a low kerb Rapier sees only its edge, although the feet are on the floor.
    grounded = !rising && (result.grounded || (before > -1 && world.floor(feet[0], feet[1] + 0.3, feet[2], 0.3 + CLOSE) !== null))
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
    get swimming() { return swimming },
    get climb() { return vy },
    get breath() { return breath },
    step(input, delta) {
      if (delta <= 0) return
      if (input.jump) sinceJump = 0
      const count = Math.ceil(delta / SUBSTEP - 1e-6)
      for (let i = 0; i < count; i++) substep(input, delta / count)
    },
    placeAt(position) {
      feet[0] = position[0]; feet[1] = onTop(position); feet[2] = position[2]
      safe[0] = position[0]; safe[1] = position[1]; safe[2] = position[2]
      vx = vy = vz = sinceSafe = 0
      swimming = gasping = false
      breath = 1
      sinceGround = sinceJump = Infinity
    },
  }
}
