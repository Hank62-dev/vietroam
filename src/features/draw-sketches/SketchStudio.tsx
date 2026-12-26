import { useFrame, useThree } from '@react-three/fiber'
import { useEffect, useRef } from 'react'
import { PerspectiveCamera, Vector2, Vector3, type Object3D, type Scene, type WebGLRenderer } from 'three'
import { useSketchArt, type Sketch } from '@/entities/sketch'
import { LAYER, PICTURE_ASPECT } from '@/shared/config/scene'
import { createPass, createSceneTarget, passToCanvas, toJpeg, type Pass } from '@/shared/lib/post'
import { shadersReady } from '@/shared/lib/shaders'
import { PENCIL, WATERCOLOUR } from './shaders'

const WIDTH = 900, HEIGHT = WIDTH / PICTURE_ASPECT, NEAR = 0.3, FAR = 4000
/** Frames between two drawings, so that the title screen keeps moving. */
const PAUSE = 8

const ahead = new Vector3()

const STYLES = [
  { key: 'pencil', shader: PENCIL, without: [LAYER.modern, LAYER.guides, LAYER.avatar, LAYER.people] },
  { key: 'colour', shader: WATERCOLOUR, without: [LAYER.guides, LAYER.avatar, LAYER.people] },
] as const

/** Draws the scene as it looks from a sketch's spot, leaving out some groups. */
function drawPicture(gl: WebGLRenderer, scene: Scene, { shot, blank }: Sketch, { without }: (typeof STYLES)[number], pass: Pass) {
  const camera = new PerspectiveCamera(shot.fov, PICTURE_ASPECT, NEAR, FAR)
  camera.position.set(...shot.position)
  camera.rotation.set(-shot.pitch, shot.yaw, 0, 'YXZ')
  camera.updateMatrixWorld()

  const hidden: Object3D[] = []
  scene.traverse((object) => { if (object.visible && (without as readonly string[]).includes(object.name)) hidden.push(object) })
  const target = createSceneTarget(WIDTH, HEIGHT), before = gl.getRenderTarget()
  for (const object of hidden) object.visible = false
  gl.setRenderTarget(target)
  gl.render(scene, camera)
  gl.setRenderTarget(before)
  for (const object of hidden) object.visible = true

  pass.uniforms.tColor!.value = target.texture
  pass.uniforms.tDepth!.value = target.depthTexture
  pass.uniforms.uBlank!.value = blank ?? -1
  const picture = passToCanvas(gl, pass, WIDTH, HEIGHT)
  target.dispose()
  return picture
}

/** Lights the scene for an hour of the day around a place. Returns a function that undoes it. */
type Light = (hour: number, centre: Vector3) => () => void

/** Draws every page of the journal in the background: once as grandfather left it, once in colour as the place looks today. */
export function SketchStudio({ on, sketches, light }: { on: boolean; sketches: readonly Sketch[]; light: Light }) {
  const frame = useRef(0), alive = useRef(true), passes = useRef<Pass[]>(null), gl = useThree((state) => state.gl)
  useEffect(() => {
    const made = STYLES.map(({ shader }) => createPass({ tColor: { value: null }, tDepth: { value: null }, uSize: { value: new Vector2(WIDTH, HEIGHT) }, uRange: { value: new Vector2(NEAR, FAR) }, uBlank: { value: -1 } }, shader))
    alive.current = true
    for (const pass of made) pass.ask(gl)
    void shadersReady(gl).then(() => { if (alive.current) passes.current = made })
    return () => {
      alive.current = false
      passes.current = null
      for (const pass of made) pass.dispose()
    }
  }, [gl])

  useFrame(({ gl, scene }) => {
    if (!on || !passes.current) return
    const turn = frame.current++ / PAUSE, sketch = sketches[Math.floor(turn / STYLES.length)]
    if (!sketch || !Number.isInteger(turn)) return
    const style = STYLES[turn % STYLES.length]!, { stand: [x, y, z], shot: { yaw } } = sketch
    // Shadows only reach so far, so they are thrown around a point a little ahead.
    const undo = light(sketch.drawnAt, ahead.set(x - Math.sin(yaw) * 18, y, z - Math.cos(yaw) * 18)), picture = drawPicture(gl, scene, sketch, style, passes.current[turn % STYLES.length]!)
    undo()
    picture
      .then((canvas) => toJpeg(canvas, 0.9))
      .then((blob) => { if (alive.current) useSketchArt.setState((art) => ({ [sketch.id]: { pencil: '', colour: '', ...art[sketch.id], [style.key]: URL.createObjectURL(blob) } })) })
      .catch((error: unknown) => console.warn(`Could not draw ${sketch.id}`, error))
  }, -10)
  return null
}
