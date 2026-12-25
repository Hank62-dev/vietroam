import { useFrame, useThree } from '@react-three/fiber'
import { useEffect, useRef } from 'react'
import { Vector3, type Group } from 'three'
import type { CharacterWorld } from '@/entities/physics'
import { playerView, takeTravel, usePlayerStore, type Travel } from '@/entities/player'
import { useSession } from '@/entities/session'
import { controls, listen, readMove, takeScroll } from '@/shared/lib/controls'
import { gameClock } from '@/shared/lib/game-clock'
import { clamp, easeShare } from '@/shared/lib/math'
import type { Vec3 } from '@/shared/lib/world'
import { createWalker } from '../lib/walker'
import { Avatar } from './Avatar'

const EYE = 1.5, FADE_MS = 350, PITCH = 0.18
const STILL = { x: 0, y: 0, run: false }

// Reused every frame. There is only ever one player.
const eye: Vec3 = [0, 0, 0], back: Vec3 = [0, 0, 0], target = new Vector3()

export function Player({ world, spawn }: { world: CharacterWorld; spawn: Travel }) {
  const canvas = useThree((state) => state.gl.domElement)
  const game = useRef<{ walker: ReturnType<typeof createWalker>; reach: number; distance: number; facing: number; smoothY: number }>(null)
  const avatar = useRef<Group>(null)

  useEffect(() => {
    controls.yaw = spawn.yaw
    controls.pitch = PITCH
    return listen(canvas)
  }, [canvas, spawn])

  useFrame(({ camera }, delta) => {
    game.current ??= { walker: createWalker(world, spawn.position), reach: 5, distance: 1, facing: spawn.yaw, smoothY: spawn.position[1] }
    const state = game.current, { walker } = state, { mode } = useSession.getState()

    const travel = takeTravel()
    if (travel) {
      walker.placeAt(travel.position)
      controls.yaw = state.facing = travel.yaw
      controls.pitch = travel.pitch ?? PITCH
      state.smoothY = travel.position[1]
    }

    const rescued = usePlayerStore.getState().rescued
    if (walker.drowning && !rescued) {
      usePlayerStore.setState({ rescued: true })
      setTimeout(() => {
        walker.placeAt(walker.safe)
        state.smoothY = walker.safe[1]
        usePlayerStore.setState({ rescued: false })
      }, FADE_MS)
    }

    // In photo mode the clock stands still, and so does the player; reading only takes the hands off the controls.
    const walking = mode === 'walk', move = walking ? readMove() : STILL, sin = Math.sin(controls.yaw), cos = Math.cos(controls.yaw)
    const x = move.x * cos - move.y * sin, z = -move.x * sin - move.y * cos
    if (!rescued) walker.step({ x, z, run: move.run, jump: walking && controls.jump }, gameClock.delta)
    if (mode !== 'photo') controls.jump = false

    const [px, py, pz] = walker.feet
    playerView.position.set(px, py, pz)
    playerView.safe = walker.safe
    // Steps lift the feet at once; the eye follows a little later so that stairs do not shake the picture.
    state.smoothY += (py - state.smoothY) * easeShare(walker.grounded ? 14 : 40, delta)

    if (avatar.current) {
      if (Math.hypot(x, z) > 0.1) {
        const turn = Math.atan2(-x, -z) - state.facing
        state.facing += Math.atan2(Math.sin(turn), Math.cos(turn)) * easeShare(12, delta)
      }
      avatar.current.position.set(px, state.smoothY, pz)
      avatar.current.rotation.y = state.facing
    }
    if (mode === 'photo') return                                    // the photo camera has taken over

    state.reach = clamp(state.reach * Math.exp(takeScroll() * 0.001), 2.2, 10)
    const flat = Math.cos(controls.pitch)
    eye[0] = px; eye[1] = state.smoothY + EYE; eye[2] = pz
    back[0] = sin * flat; back[1] = Math.sin(controls.pitch); back[2] = cos * flat
    const clear = world.clearDistance(eye, back, state.reach)
    // In at once when something is in the way, out again gently.
    state.distance = clear < state.distance ? clear : state.distance + (clear - state.distance) * easeShare(5, delta)
    if (avatar.current) avatar.current.visible = state.distance > 1
    camera.position.set(eye[0] + back[0] * state.distance, Math.max(eye[1] + back[1] * state.distance, 0.5), eye[2] + back[2] * state.distance)
    camera.lookAt(target.set(eye[0] - back[0], eye[1] - back[1], eye[2] - back[2]))
  }, -50)

  return <Avatar ref={avatar} />
}
