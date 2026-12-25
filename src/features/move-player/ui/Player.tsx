import { useFrame, useThree } from '@react-three/fiber'
import { useEffect, useRef } from 'react'
import { PerspectiveCamera, Vector3, type Group } from 'three'
import { Person, TRAVELLER, type Motion } from '@/entities/character'
import type { CharacterWorld } from '@/entities/physics'
import { playerView, takeTravel, usePlayerStore, type Seat, type Travel } from '@/entities/player'
import { useSession } from '@/entities/session'
import { LAYER } from '@/shared/config/scene'
import { controls, listen, readMove, takeScroll } from '@/shared/lib/controls'
import { gameClock } from '@/shared/lib/game-clock'
import { clamp, easeShare } from '@/shared/lib/math'
import { playEffect } from '@/shared/lib/sound'
import type { Vec3 } from '@/shared/lib/world'
import { createSitting, type Pose, type Sitting } from '../lib/sitting'
import { createWalker } from '../lib/walker'

const EYE = 1.5, SEATED_EYE = 1.06, FADE_MS = 350, PITCH = 0.18
const STILL = { x: 0, y: 0, run: false }

// Reused every frame. There is only ever one player.
const eye: Vec3 = [0, 0, 0], back: Vec3 = [0, 0, 0], target = new Vector3(), place = new Vector3(), pair = new Vector3(), aside = new Vector3()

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
  sitting: Sitting | null
  /** Height of the eye above the feet, and the wish to look from where the seat asks for it. */
  eye: number
  /** 1 while a panel at the edge of the screen asks for room. */
  aside: number
  view: Seat['view'] | null
}

interface Props {
  world: CharacterWorld
  spawn: Travel
  /** Feet of the person the player is talking to. */
  partner: Vec3 | null
}

export function Player({ world, spawn, partner }: Props) {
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
    game.current ??= { walker: createWalker(world, spawn.position), reach: 5, cabinReach: 0, distance: 1, facing: spawn.yaw, smoothY: spawn.position[1], company: 0, aboard: false, sitting: null, eye: EYE, aside: 0, view: null }
    const state = game.current, { walker } = state, { mode } = useSession.getState()

    const travel = takeTravel()
    if (travel) {
      playerView.carrier = playerView.seat = null
      state.sitting = null
      walker.placeAt(travel.position)
      controls.yaw = state.facing = travel.yaw
      controls.pitch = travel.pitch ?? PITCH
      state.smoothY = travel.position[1]
      state.cabinReach = 0
    }
    const { carrier } = playerView
    if (carrier && !state.aboard) controls.pitch = 0.04             // out of the window, not at the floor
    state.aboard = carrier !== null

    const rescued = usePlayerStore.getState().rescued
    if (walker.drowning && !rescued) {
      usePlayerStore.setState({ rescued: true })
      playEffect('step-water')
      setTimeout(() => {
        walker.placeAt(walker.safe)
        state.smoothY = walker.safe[1]
        usePlayerStore.setState({ rescued: false })
      }, FADE_MS)
    }

    // In photo mode the clock stands still, and so does the player; talking or reading only takes the hands off the controls.
    const walking = mode === 'walk' && !carrier, move = walking ? readMove() : STILL, sin = Math.sin(controls.yaw), cos = Math.cos(controls.yaw)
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
    if (!rescued && !carrier && !pose) walker.step({ x, z, run: move.run, jump: walking && controls.jump }, gameClock.delta)
    if (mode !== 'photo') controls.jump = false

    const [px, py, pz] = carrier ? carrier.toArray() : pose ? pose.position : walker.feet
    playerView.position.set(px, py, pz)
    playerView.safe = walker.safe
    motion.current.speed = carrier ? 0 : pose ? pose.speed : walker.speed
    playerView.grounded = motion.current.grounded = carrier !== null || pose !== null || walker.grounded
    // Steps lift the feet at once; the eye follows a little later so that stairs do not shake the picture.
    state.smoothY = carrier ? py : state.smoothY + (py - state.smoothY) * easeShare(walker.grounded ? 14 : 40, delta)

    if (avatar.current) {
      const towards = partner ? [partner[0] - px, partner[2] - pz] : [x, z]
      if (pose) state.facing = pose.yaw
      else if (Math.hypot(towards[0]!, towards[1]!) > 0.1) {
        const turn = Math.atan2(-towards[0]!, -towards[1]!) - state.facing
        state.facing += Math.atan2(Math.sin(turn), Math.cos(turn)) * easeShare(12, delta)
      }
      avatar.current.position.set(px, state.smoothY, pz)
      avatar.current.rotation.y = state.facing
    }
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
    state.eye += ((pose?.seated ? SEATED_EYE : EYE) - state.eye) * easeShare(4, delta)
    if (carrier) state.cabinReach = zoom > 0 && state.cabinReach < 2.5 ? 6 : state.cabinReach < 5 && zoom < 0 ? 0 : clamp(state.cabinReach * Math.exp(zoom * 0.001), 0, 14)
    else state.reach = clamp(state.reach * Math.exp(zoom * 0.001), 2.2, 10)
    const flat = Math.cos(controls.pitch)
    eye[0] = px; eye[1] = state.smoothY + state.eye; eye[2] = pz
    back[0] = sin * flat; back[1] = Math.sin(controls.pitch); back[2] = cos * flat
    // Someone who sits has the back of a bench right behind the eyes, so the way is measured from above it.
    const clear = world.clearDistance(pose ? [px, state.smoothY + EYE, pz] : eye, back, carrier ? state.cabinReach : state.reach)
    // In at once when something is in the way, out again gently.
    state.distance = clear < state.distance ? clear : state.distance + (clear - state.distance) * easeShare(5, delta)
    if (avatar.current) avatar.current.visible = state.distance > 1
    place.set(eye[0] + back[0] * state.distance, Math.max(eye[1] + back[1] * state.distance, 0.5), eye[2] + back[2] * state.distance)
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

  return <Person ref={avatar} name={LAYER.avatar} look={TRAVELLER} motion={motion} />
}
