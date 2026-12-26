import { useFrame, useThree } from '@react-three/fiber'
import { useEffect, useRef } from 'react'
import { Euler, PerspectiveCamera, Quaternion, Vector3, type Group } from 'three'
import { outfitOf, Person, type Holding, type Motion } from '@/entities/character'
import { BY_HAND } from '@/entities/food'
import type { CharacterWorld } from '@/entities/physics'
import { bike, coracle, HANDLEBAR, obstacles, parkBike, playerView, SADDLE, takeTravel, usePlayerStore, type Seat, type Travel } from '@/entities/player'
import { useProgress } from '@/entities/progress'
import { useSession } from '@/entities/session'
import { LAYER } from '@/shared/config/scene'
import { controls, listen, readMove, takeScroll } from '@/shared/lib/controls'
import { gameClock } from '@/shared/lib/game-clock'
import { PLAYER } from '@/shared/config/player'
import { clamp, easeShare } from '@/shared/lib/math'
import { playEffect } from '@/shared/lib/sound'
import type { Vec3 } from '@/shared/lib/world'
import { besideBike, rideBike, stepAside } from '../lib/rider'
import { createSitting, type Pose, type Sitting } from '../lib/sitting'
import { createWalker } from '../lib/walker'

const EYE = 1.5, SEATED_EYE = 1.06, FADE_MS = 350, PITCH = 0.18
const STILL = { x: 0, y: 0, run: false }
const HANDS = { left: new Vector3(...HANDLEBAR.left), right: new Vector3(...HANDLEBAR.right) }
/** Seconds after which the camera on the bike looks ahead again. */
const LOOK_AROUND = 1.6
/** Height of the hips, around which a swimmer turns. */
const HIP = 0.95

// Reused every frame. There is only ever one player.
const eye: Vec3 = [0, 0, 0], back: Vec3 = [0, 0, 0], target = new Vector3(), place = new Vector3(), pair = new Vector3(), aside = new Vector3(), tilt = new Euler(0, 0, 0, 'YXZ'), attitude = new Quaternion(), offset = new Vector3()

interface State {
  walker: ReturnType<typeof createWalker>
  /** Wanted distance of the camera: on foot, and in a vehicle, where 0 looks out through one's own eyes. */
  reach: number
  cabinReach: number
  distance: number
  facing: number
  smoothY: number
  /** 0 behind the player, 1 beside the two people who talk. */
  company: number
  aboard: boolean
  /** The yaw of the seat in the last frame. */
  turned: number
  sitting: Sitting | null
  /** Height of the eye above the feet, and the wish to look from where the seat asks for it. */
  eye: number
  /** 1 while a panel at the edge of the screen asks for room. */
  aside: number
  view: Seat['view'] | null
  /** The yaw that the camera was given last, and how long ago the player turned it. */
  yaw: number
  untouched: number
  /** In the water: 0 upright, 1 stretched out; and how steeply down. */
  prone: number
  slant: number
  stroke: number
  lift: number
  /** On the bike in the last frame. */
  mounted: boolean
}

interface Props {
  world: CharacterWorld
  spawn: Travel
  /** Feet of the person the player is talking to. */
  partner: Vec3 | null
  /** Out at sea, where someone has to come and help. */
  lost?: (x: number, y: number, z: number) => boolean
  /** Where to bring them when they came from no safe place. */
  refuge?: (x: number, y: number, z: number) => Travel
  /** Height of the waves in the open. */
  swell?: (x: number, z: number, time: number) => number
}

export function Player({ world, spawn, partner, lost, refuge, swell }: Props) {
  const canvas = useThree((state) => state.gl.domElement), short = useThree((state) => state.size.height < 500)
  const game = useRef<State>(null), avatar = useRef<Group>(null), motion = useRef<Motion>({ speed: 0, grounded: true })

  useEffect(() => {
    controls.yaw = spawn.yaw
    controls.pitch = PITCH
    return listen(canvas)
  }, [canvas, spawn])

  useEffect(() => {
    usePlayerStore.setState({ present: true })
    return () => usePlayerStore.setState({ present: false })
  }, [])

  useFrame(({ camera }, delta) => {
    game.current ??= { walker: createWalker(world, spawn.position), reach: 5, cabinReach: 0, distance: 1, facing: spawn.yaw, smoothY: spawn.position[1], company: 0, aboard: false, turned: 0, sitting: null, eye: EYE, aside: 0, view: null, yaw: spawn.yaw, untouched: 0, prone: 0, slant: 0, stroke: 0, lift: 0, mounted: false }
    const state = game.current, { walker } = state, { mode } = useSession.getState()

    const travel = takeTravel()
    if (travel) {
      playerView.carrier = playerView.seat = null
      playerView.riding = playerView.rowing = false
      playerView.deed = null
      state.sitting = null
      walker.placeAt(travel.position)
      controls.yaw = state.facing = travel.yaw
      controls.pitch = travel.pitch ?? PITCH
      state.smoothY = travel.position[1]
      state.cabinReach = 0
    }
    const { carrier } = playerView
    const perch = carrier ? playerView.perch : null
    if (carrier && !state.aboard) {
      controls.pitch = 0.04                                         // out of the window, not at the floor
      state.cabinReach = perch?.reach ?? 0
      if (perch) { controls.yaw = perch.yaw; state.turned = perch.yaw }
    }
    if (perch) {
      // The view turns along with the seat.
      const turn = perch.yaw - state.turned
      controls.yaw += Math.atan2(Math.sin(turn), Math.cos(turn))
      state.turned = perch.yaw
    }
    state.aboard = carrier !== null

    const rescued = usePlayerStore.getState().rescued
    if (walker.swimming && lost?.(...walker.feet) && !rescued) {
      usePlayerStore.setState({ rescued: true })
      playEffect('step-water')
      setTimeout(() => {
        walker.placeAt(lost(...walker.safe) && refuge ? refuge(...walker.safe).position : walker.safe)
        state.smoothY = walker.safe[1]
        usePlayerStore.setState({ rescued: false })
      }, FADE_MS)
    }

    // In photo mode the clock stands still, and so does the player; talking or reading only takes the hands off the controls.
    const { riding } = playerView, walking = mode === 'walk' && !carrier, move = walking && !playerView.deed ? readMove() : STILL, sin = Math.sin(controls.yaw), cos = Math.cos(controls.yaw)
    const x = move.x * cos - move.y * sin, z = -move.x * sin - move.y * cos

    // Sitting lasts until the player walks off, or has something else to do.
    if (playerView.seat && ((walking && !state.view && (Math.hypot(move.x, move.y) > 0.2 || controls.jump)) || mode === 'talking' || carrier || rescued)) playerView.seat = null
    if (playerView.seat && !state.sitting) {
      state.sitting = createSitting(playerView.seat, walker.feet, state.facing)
      state.view = playerView.seat.view
      motion.current.pack = new Vector3(...playerView.seat.pack)
    }
    const seated = state.sitting
    let pose: Pose | null = null
    if (seated) {
      if (!playerView.seat) seated.rise()
      pose = seated.step(gameClock.delta)
      if (seated.done) {
        walker.placeAt(seated.entry)
        state.sitting = pose = state.view = null
      }
    }
    motion.current.act = pose?.seated ? (playerView.seat?.mealId ? (mode === 'tasting' ? 'eat' : 'table') : 'look') : null
    motion.current.byHand = BY_HAND.has(playerView.seat?.mealId ?? '')
    const { deed } = playerView
    motion.current.holding = playerView.load && !riding && !carrier && !pose && !walker.swimming ? (playerView.load as Holding) : null
    if (deed && (riding || carrier || pose || walker.swimming)) playerView.deed = null
    else if (deed) {
      deed.spent += gameClock.delta
      motion.current.act = deed.act
      motion.current.beat = deed.beat ?? deed.spent
      motion.current.holding = deed.holding as Holding | null
      motion.current.angling = deed.angling
      motion.current.strain = deed.strain
      if (deed.spent >= deed.seconds) { playerView.deed = null; deed.onDone() }
    }
    if (riding) {
      if (!rescued) rideBike(world, bike, { throttle: move.y, steer: move.x, fast: move.run }, obstacles, gameClock.delta)
      for (const i of [0, 1, 2] as const) walker.feet[i] = walker.safe[i] = bike.position[i]
      motion.current.act = 'ride'
      motion.current.hands = HANDS
      state.mounted = true
    } else {
      motion.current.hands = perch?.hands
      if (perch) motion.current.act = perch.act
      if (state.mounted) {
        // Off the bike, unless the player has just been taken somewhere else.
        state.mounted = false
        if (!travel) walker.placeAt(besideBike(world, bike))
        parkBike(bike.position, bike.yaw)
      }
      if (!rescued && !carrier && !pose) {
        const push = playerView.rowing ? 1.5 : !walker.swimming && move.run && gameClock.elapsed < playerView.freshUntil ? 1.22 : 1
        walker.step({ x: x * push, z: z * push, run: move.run, jump: walking && controls.jump, dive: walking && !playerView.rowing && controls.held.has('dive'), rise: walking && controls.held.has('jump') }, gameClock.delta)
        if (obstacles.length > 0) stepAside(world, walker.feet, obstacles)
        // A step closer or back, until the hands reach what there is to do.
        const work = playerView.deed?.at
        if (work) {
          const dx = work.x - walker.feet[0], dz = work.z - walker.feet[2], away = Math.hypot(dx, dz) || 1, step = clamp(away - work.reach, -1.4 * gameClock.delta, 1.4 * gameClock.delta)
          if (Math.abs(step) > 0.002) world.move(walker.feet, [(dx / away) * step, 0, (dz / away) * step])
        }
      }
    }
    // Whatever moves reports again until the next frame.
    obstacles.length = 0
    const swimming = !carrier && !pose && !riding && walker.swimming, under = swimming && walker.feet[1] < -PLAYER.floatDepth - 0.5
    // Back in shallow water the boat stays behind.
    if (!swimming) playerView.rowing = false
    const { rowing } = playerView
    playerView.swim = swimming && !rowing ? { breath: walker.breath, under } : null
    const known = usePlayerStore.getState(), edge = !carrier && world.atEdge(walker.feet[0], walker.feet[2])
    if (known.edge !== edge) usePlayerStore.setState({ edge })
    if (known.swimming !== (swimming && !rowing) || known.riding !== riding || known.rowing !== rowing) usePlayerStore.setState({ swimming: swimming && !rowing, riding, rowing })
    if (rowing) {
      const before = Math.floor(state.stroke), pace = walker.speed
      state.stroke += gameClock.delta * (0.12 + pace * 0.33)
      state.prone = state.slant = 0
      motion.current.act = 'row'
      motion.current.holding = 'paddle'
      motion.current.stroke = state.stroke
      if (pace > 0.35 && Math.floor(state.stroke) !== before) playEffect('step-water')
    } else if (swimming) {
      const pace = Math.hypot(walker.speed, walker.climb), moving = pace > 0.35, before = Math.floor(state.stroke)
      state.stroke += gameClock.delta * (moving ? (move.run ? 0.95 : 0.55) : 0.5)
      state.prone += ((moving ? 1 : 0) - state.prone) * easeShare(3, gameClock.delta)
      state.slant += (Math.atan2(walker.climb, Math.max(walker.speed, 0.5)) * (under || walker.climb < -0.4 ? 0.8 : 0) - state.slant) * easeShare(3, gameClock.delta)
      motion.current.act = moving ? 'swim' : 'tread'
      motion.current.stroke = state.stroke
      motion.current.crawl = (motion.current.crawl ?? 0) + ((move.run && !under ? 1 : 0) - (motion.current.crawl ?? 0)) * easeShare(3, gameClock.delta)
      if (moving && !under && Math.floor(state.stroke) !== before) playEffect('step-water')
    } else state.prone = state.slant = 0
    if (mode !== 'photo') controls.jump = false

    const [px, feet, pz] = carrier ? carrier.toArray() : pose ? pose.position : walker.feet
    const py = carrier || pose || swimming || (!walker.grounded && !riding) ? feet : feet + world.lift([px, feet, pz])
    playerView.position.set(px, py, pz)
    playerView.safe = walker.safe
    motion.current.speed = carrier || riding || swimming ? 0 : pose ? pose.speed : walker.speed
    playerView.grounded = motion.current.grounded = carrier !== null || pose !== null || swimming || riding || walker.grounded
    // Steps lift the feet at once; the eye follows a little later so that stairs do not shake the picture.
    state.smoothY = carrier ? py : state.smoothY + (py - state.smoothY) * easeShare(riding ? 11 : walker.grounded ? 14 : 40, delta)

    if (avatar.current) {
      const towards = partner ? [partner[0] - px, partner[2] - pz] : playerView.deed?.at ? [playerView.deed.at.x - px, playerView.deed.at.z - pz] : [x, z]
      if (pose) state.facing = pose.yaw
      else if (perch) state.facing = perch.yaw
      else if (riding) state.facing = bike.yaw
      else if (Math.hypot(towards[0]!, towards[1]!) > 0.1) {
        const turn = Math.atan2(-towards[0]!, -towards[1]!) - state.facing
        state.facing += Math.atan2(Math.sin(turn), Math.cos(turn)) * easeShare(12, delta)
      }
      if (riding) {
        attitude.setFromEuler(tilt.set(bike.pitch, bike.yaw, bike.lean))
        avatar.current.position.set(...SADDLE).applyQuaternion(attitude).add(offset.set(px, state.smoothY, pz))
        bike.lift = py - feet
      } else if (rowing) {
        // Sits on the plank; the boat follows the waves, and its owner the boat.
        const at = (dx: number, dz: number) => swell?.(px + dx, pz + dz, gameClock.elapsed) ?? 0, high = (at(0.8, 0) + at(-0.8, 0) + at(0, 0.8) + at(0, -0.8)) / 4
        coracle.position.set(px, high, pz)
        coracle.yaw = state.facing
        attitude.setFromEuler(tilt.set(Math.atan2(at(-sin * 0.8, -cos * 0.8) - at(sin * 0.8, cos * 0.8), 1.6) * 0.7, state.facing, 0))
        avatar.current.position.set(0, -0.2, 0.1).applyQuaternion(attitude).add(offset.set(px, high, pz))
      } else if (swimming) {
        // Stretched out at the surface, upright on the spot, head down on the way to the bottom.
        attitude.setFromEuler(tilt.set(-0.16 - state.prone * (1.28 - state.slant), state.facing, 0))
        const lift = under ? 0 : (swell?.(px, pz, gameClock.elapsed) ?? 0)
        state.lift += (lift - state.lift) * easeShare(9, gameClock.delta)
        avatar.current.position.set(px, state.smoothY + HIP + state.prone * 0.36 + state.lift, pz).sub(offset.set(0, HIP, 0).applyQuaternion(attitude))
      } else {
        attitude.setFromEuler(tilt.set(0, state.facing, 0))
        avatar.current.position.set(px, state.smoothY, pz)
      }
      avatar.current.quaternion.copy(attitude)
    }
    playerView.facing = state.facing
    if (mode === 'photo') return                                    // the photo camera has taken over

    const zoom = takeScroll()
    if (state.view) {
      // The camera swings to a good place once, and then belongs to the player again.
      const turn = state.view.yaw - controls.yaw, off = Math.atan2(Math.sin(turn), Math.cos(turn)), share = easeShare(2.4, delta)
      controls.yaw += off * share
      controls.pitch += (state.view.pitch - controls.pitch) * share
      state.reach += (state.view.reach - state.reach) * share
      if (pose?.seated && Math.abs(off) < 0.03) state.view = null
    }
    if (riding && Math.abs(controls.yaw - state.yaw) < 0.0005) state.untouched += delta
    else state.untouched = 0
    if (riding && state.untouched > LOOK_AROUND && Math.abs(bike.speed) > 0.8) {
      // Behind the bike again, faster the faster it goes.
      const turn = bike.yaw - controls.yaw
      controls.yaw += Math.atan2(Math.sin(turn), Math.cos(turn)) * easeShare(1 + Math.abs(bike.speed) * 0.22, delta)
    }
    state.yaw = controls.yaw
    state.eye += ((perch ? perch.eye : pose?.seated ? SEATED_EYE : rowing ? PLAYER.floatDepth + 1.15 : swimming ? (under ? 1.15 : PLAYER.floatDepth + 0.42) : riding ? 1.42 : EYE) - state.eye) * easeShare(4, delta)
    if (carrier) state.cabinReach = zoom > 0 && state.cabinReach < 2.5 ? 6 : state.cabinReach < 5 && zoom < 0 ? 0 : clamp(state.cabinReach * Math.exp(zoom * 0.001), 0, 14)
    else state.reach = clamp(state.reach * Math.exp(zoom * 0.001), 2.2, 10)
    const flat = Math.cos(controls.pitch)
    eye[0] = px; eye[1] = state.smoothY + state.eye; eye[2] = pz
    back[0] = sin * flat; back[1] = Math.sin(controls.pitch); back[2] = cos * flat
    // Someone who sits has the back of a bench right behind the eyes, so the way is measured from above it.
    const clear = perch ? state.cabinReach : world.clearDistance(pose ? [px, state.smoothY + EYE, pz] : eye, back, carrier ? state.cabinReach : riding ? state.reach + 0.6 + Math.abs(bike.speed) * 0.09 : state.reach)
    // In at once when something is in the way, out again gently.
    state.distance = clear < state.distance ? clear : state.distance + (clear - state.distance) * easeShare(5, delta)
    if (avatar.current) avatar.current.visible = state.distance > 1
    place.set(eye[0] + back[0] * state.distance, under ? Math.min(eye[1] + back[1] * state.distance, -0.35) : Math.max(eye[1] + back[1] * state.distance, 0.45), eye[2] + back[2] * state.distance)
    target.set(eye[0] - back[0], eye[1] - back[1], eye[2] - back[2])

    state.aside += ((pose && mode !== 'walk' ? 1 : 0) - state.aside) * easeShare(3, delta)
    if (state.aside > 0.002) {
      // Room for the panel: at the right of a wide screen, at the bottom of a narrow one.
      const wide = camera instanceof PerspectiveCamera && camera.aspect > 1.3, shift = wide ? state.aside * state.distance * 0.34 : 0
      place.x += cos * shift; place.z -= sin * shift
      target.x += cos * shift; target.z -= sin * shift
      if (!wide) target.y -= state.aside * 0.36
    }

    state.company += ((partner ? 1 : 0) - state.company) * easeShare(5, delta)
    if (partner) {
      // Both people from the side, a little behind the player, and high enough in the picture to clear the words below.
      const dx = partner[0] - px, dz = partner[2] - pz, apart = Math.hypot(dx, dz) || 1, far = camera instanceof PerspectiveCamera && camera.aspect < 1 ? 5.4 : 3.3
      const side = back[0] * dz - back[2] * dx > 0 ? 1 : -1
      pair.set((px + partner[0]) / 2, state.smoothY + (short ? 0.45 : 0.95), (pz + partner[2]) / 2)
      aside.set((-dx * 0.62 + side * dz * 0.78) / apart, 0.2, (-dz * 0.62 - side * dx * 0.78) / apart).normalize()
      aside.multiplyScalar(world.clearDistance([pair.x, state.smoothY + EYE, pair.z], aside.toArray(), far)).add(pair)
      aside.y += state.smoothY + EYE - pair.y
    }
    if (state.company > 0.002) {
      place.lerp(aside, state.company)
      target.lerp(pair, state.company)
    }
    camera.position.copy(place)
    camera.lookAt(target)
  }, -50)

  const outfit = useProgress(({ save }) => save.outfit)
  return <Person ref={avatar} name={LAYER.avatar} look={outfitOf(outfit).look} motion={motion} />
}
