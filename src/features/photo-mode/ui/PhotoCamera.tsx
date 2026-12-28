import { useFrame, useThree } from '@react-three/fiber'
import { useEffect, useRef } from 'react'
import { Matrix4, PerspectiveCamera } from 'three'
import { everybody } from '@/entities/character'
import { shareInView, type Landmark } from '@/entities/landmark'
import type { CharacterWorld } from '@/entities/physics'
import { playerView } from '@/entities/player'
import { judgeSketch, nearestSketch, type Sketch, type View } from '@/entities/sketch'
import { useQuality } from '@/entities/settings'
import { dayClock } from '@/entities/time-of-day'
import { LAYER, PICTURE_ASPECT } from '@/shared/config/scene'
import { REST } from '@/shared/config/debug'
import { drawn, drawsNow } from '@/shared/lib/pace'
import { controls, readMove, takeScroll } from '@/shared/lib/controls'
import { gameClock } from '@/shared/lib/game-clock'
import { clamp } from '@/shared/lib/math'
import { playEffect } from '@/shared/lib/sound'
import type { Vec3 } from '@/shared/lib/world'
import { playBack, resetLens, useLens, ZOOM, type Shot } from '../lib/lens'
import { createStudio } from '../lib/studio'

const EYE = 1.5
/** The camera may leave the player's eye by this much. */
const TETHER = 4
const SPEED = 1.8, FAST = 4
/** A drawing this close is laid over the viewfinder. */
const SKETCH_REACH = 18
const JUDGE_EVERY = 0.15
/** A landmark counts as photographed when this much of it can be seen. */
const RECOGNISED = 0.3
const PICTURE_WIDTH = matchMedia('(pointer: coarse)').matches ? 1500 : 1800

const lens = new Matrix4()

interface Props {
  world: CharacterWorld
  landmarks: readonly Landmark[]
  sketches: readonly Sketch[]
  completedSketchIds: readonly string[]
  onShot: (shot: Shot) => void
}

/** Takes over the drawing of each frame while the player looks through the camera. */
export function PhotoCamera({ world, landmarks, sketches, completedSketchIds, onShot }: Props) {
  const gl = useThree((state) => state.gl), size = useThree((state) => state.size), quality = useQuality()
  const live = useRef<{ camera: PerspectiveCamera; studio: ReturnType<typeof createStudio>; position: Vec3; eye: Vec3; presses: number; sinceJudged: number; sketch: Sketch | null }>(null)
  const report = useRef(onShot)
  useEffect(() => { report.current = onShot })

  useEffect(() => {
    const pitch = controls.pitch
    if (document.pointerLockElement) document.exitPointerLock()
    controls.lockable = false
    controls.pitch = 0
    controls.jump = false
    takeScroll()
    gameClock.setPaused(true)
    everybody.wanted = true
    return () => {
      Object.assign(controls, { lockable: true, pitch, sensitivity: 1, jump: false })
      gameClock.setPaused(false)
      everybody.wanted = false
      live.current?.studio.dispose()
      live.current = null
      resetLens()
    }
  }, [])
  useEffect(() => () => gl.setViewport(0, 0, size.width, size.height), [gl, size])

  // A positive priority makes this the one place that draws.
  useFrame(({ scene }, delta) => {
    if (!live.current) {
      const eye: Vec3 = [playerView.position.x, playerView.position.y + EYE, playerView.position.z]
      const sketch = nearestSketch(sketches, completedSketchIds, eye, SKETCH_REACH)
      live.current = { camera: new PerspectiveCamera(ZOOM.start, PICTURE_ASPECT, 0.15, 4000), studio: createStudio(quality === 'high'), position: [...eye], eye, presses: 0, sinceJudged: 1, sketch }
      useLens.setState({ sketchId: sketch?.id ?? null })
    }
    const state = live.current, { camera, studio, position, eye, sketch } = state, { roll, blur, filter, ev, point, frame, presses, busy } = useLens.getState()

    const scroll = takeScroll()
    if (scroll) useLens.setState(({ fov }) => ({ fov: clamp(Math.round(fov * Math.exp(scroll * 0.0008)), ZOOM.min, ZOOM.max) }))
    const { fov } = useLens.getState()
    controls.sensitivity = fov / ZOOM.start

    // Glide along the direction of view, but not through walls and not far from the player.
    const move = readMove(), step = (move.run ? FAST : SPEED) * Math.min(delta, 0.1), push = Math.hypot(move.x, move.y)
    const sin = Math.sin(controls.yaw), cos = Math.cos(controls.yaw), flat = Math.cos(controls.pitch)
    if (push > 0.05) {
      const way: Vec3 = [move.x * cos - move.y * sin * flat, -move.y * Math.sin(controls.pitch), -move.x * sin - move.y * cos * flat]
      const length = Math.hypot(...way), unit = way.map((value) => value / length) as Vec3
      const go = world.clearDistance(position, unit, step * push)
      for (const k of [0, 1, 2] as const) position[k] += unit[k] * go
      const away = Math.hypot(position[0] - eye[0], position[1] - eye[1], position[2] - eye[2])
      if (away > TETHER) for (const k of [0, 1, 2] as const) position[k] = eye[k] + ((position[k] - eye[k]) * TETHER) / away
      position[1] = Math.max(position[1], 0.5)
    }

    const view: View = { position, yaw: controls.yaw, pitch: controls.pitch, roll: (roll * Math.PI) / 180, fov }
    camera.position.set(...position)
    camera.rotation.set(-view.pitch, view.yaw, view.roll, 'YXZ')
    if (camera.fov !== fov) { camera.fov = fov; camera.updateProjectionMatrix() }
    camera.updateMatrixWorld()
    const avatar = scene.getObjectByName(LAYER.avatar)
    if (avatar) avatar.visible = Math.hypot(position[0] - eye[0], position[1] - eye[1], position[2] - eye[2]) > 0.9

    if (sketch && (state.sinceJudged += delta) > JUDGE_EVERY) {
      state.sinceJudged = 0
      const { match, hint, early = false } = judgeSketch(view, sketch, dayClock.hour), shown = useLens.getState()
      if (shown.match !== match || shown.hint !== hint) useLens.setState({ match, hint, early })
    }

    const pressed = presses !== state.presses || controls.jump
    state.presses = presses
    controls.jump = false
    if (pressed && !busy) {
      useLens.setState({ busy: true })
      playEffect('shutter')
      lens.multiplyMatrices(camera.projectionMatrix, camera.matrixWorldInverse)
      const landmarkIds = landmarks.filter(({ bounds }) => shareInView(bounds, lens, position, world.sightDistance) >= RECOGNISED).map(({ id }) => id)
      const sketchId = sketch && judgeSketch(view, sketch, dayClock.hour).match ? sketch.id : null
      studio.take(gl, scene, camera, { blur, filter, ev, point }, REST ? 480 : PICTURE_WIDTH)      // small where drawing is slow, in tests
        .then((picture) => { playBack(picture.thumbnail); report.current({ ...picture, landmarkIds, sketchId }) })
        .catch((error: unknown) => console.warn('The photo could not be saved', error))
        .finally(() => useLens.setState({ busy: false }))
    }

    if (!frame || !drawsNow()) return
    studio.preview(gl, scene, camera, { blur, filter, ev, point }, { ...frame, y: size.height - frame.y - frame.height })
    drawn()
  }, 1)
  return null
}
