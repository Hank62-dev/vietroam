import { useFrame, useThree } from '@react-three/fiber'
import { use, useEffect, useRef } from 'react'
import { Vector3, type Group } from 'three'
import { playerView, takeTravel, usePlayerStore } from '@/entities/player'
import { gameClock } from '@/shared/lib/game-clock'
import { easeShare } from '@/shared/lib/math'
import type { Spot, Vec3, WorldShape } from '@/shared/lib/world'
import { createCharacterWorld, loadPhysics, type CharacterWorld } from '../lib/character-world'
import { controls, listen, readMove } from '../lib/controls'
import { createWalker } from '../lib/walker'
import { Avatar } from './Avatar'

const EYE = 1.5, FADE_MS = 350

// Reused every frame. There is only ever one player.
const eye: Vec3 = [0, 0, 0], back: Vec3 = [0, 0, 0], target = new Vector3()

// Building the world takes a moment, and going back to the title and in again must not repeat it.
const worlds = new WeakMap<WorldShape, CharacterWorld>()
function worldOf(shape: WorldShape) {
  let world = worlds.get(shape)
  if (!world) worlds.set(shape, (world = createCharacterWorld(shape)))
  return world
}

export { loadPhysics }

export default function Player({ shape, spawn }: { shape: WorldShape; spawn: Spot }) {
  use(loadPhysics())
  const canvas = useThree((state) => state.gl.domElement)
  const world = worldOf(shape)
  const game = useRef<{ walker: ReturnType<typeof createWalker>; distance: number; facing: number; smoothY: number }>(null)
  const avatar = useRef<Group>(null)

  useEffect(() => {
    controls.yaw = spawn.yaw
    controls.pitch = 0.18
    return listen(canvas)
  }, [canvas, spawn])

  useFrame(({ camera }, delta) => {
    game.current ??= { walker: createWalker(world, spawn.position), distance: 1, facing: spawn.yaw, smoothY: spawn.position[1] }
    const state = game.current, { walker } = state

    const travel = takeTravel()
    if (travel) {
      walker.placeAt(travel.position)
      controls.yaw = state.facing = travel.yaw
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

    const move = readMove(), sin = Math.sin(controls.yaw), cos = Math.cos(controls.yaw)
    const x = move.x * cos - move.y * sin, z = -move.x * sin - move.y * cos
    if (!rescued) walker.step({ x, z, run: move.run, jump: controls.jump }, gameClock.delta)
    controls.jump = false

    const [px, py, pz] = walker.feet
    playerView.position.set(px, py, pz)
    // Steps lift the feet at once; the eye follows a little later so that stairs do not shake the picture.
    state.smoothY += (py - state.smoothY) * easeShare(walker.grounded ? 14 : 40, delta)

    if (avatar.current) {
      if (Math.hypot(x, z) > 0.1) {
        const turn = Math.atan2(-x, -z) - state.facing
        state.facing += Math.atan2(Math.sin(turn), Math.cos(turn)) * easeShare(12, delta)
      }
      avatar.current.position.set(px, state.smoothY, pz)
      avatar.current.rotation.y = state.facing
      avatar.current.visible = state.distance > 1
    }

    const flat = Math.cos(controls.pitch)
    eye[0] = px; eye[1] = state.smoothY + EYE; eye[2] = pz
    back[0] = sin * flat; back[1] = Math.sin(controls.pitch); back[2] = cos * flat
    const clear = world.clearDistance(eye, back, controls.distance)
    // In at once when something is in the way, out again gently.
    state.distance = clear < state.distance ? clear : state.distance + (clear - state.distance) * easeShare(5, delta)
    camera.position.set(eye[0] + back[0] * state.distance, Math.max(eye[1] + back[1] * state.distance, 0.5), eye[2] + back[2] * state.distance)
    camera.lookAt(target.set(eye[0] - back[0], eye[1] - back[1], eye[2] - back[2]))
  }, -50)

  return <Avatar ref={avatar} />
}
