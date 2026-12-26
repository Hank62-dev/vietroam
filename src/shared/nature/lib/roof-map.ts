import { DepthTexture, MeshBasicMaterial, NearestFilter, OrthographicCamera, WebGLRenderTarget, type Object3D, type Scene, type Vector3, type WebGLRenderer } from 'three'
import { LAYER } from '@/shared/config/scene'
import { createPass } from '@/shared/lib/post'
import { bayUniforms, ROOF_DEPTH } from '../shaders/common'

/** Metres from the middle to the edge, how far above the eye it looks from, and how far one may walk before it is made anew. */
const HALF = 28, ABOVE = 45, STALE = 7
/** Name for things in the open that keep no rain off: the sky, or lanterns on a wire. */
export const AIRY = 'airy'
const NO_ROOF = new Set<string>([LAYER.avatar, LAYER.people, LAYER.guides, AIRY])

/** The same map once more for people, coarser, as soon as the card has handed it over. */
const CELLS = 128
const known = { x: 0, y: 0, z: 0, cells: null as Uint8Array | null }

/** Whether rain reaches somebody who stands there; undefined where nobody has looked yet. */
export function isOpenAbove(x: number, y: number, z: number): boolean | undefined {
  if (!known.cells) return undefined
  const cell = (off: number) => Math.floor((off / (2 * HALF) + 0.5) * CELLS), i = cell(x - known.x), k = cell(known.z - z)
  if (i < 0 || k < 0 || i >= CELLS || k >= CELLS) return undefined
  const at = (k * CELLS + i) * 4
  return known.y - ((known.cells[at]! + known.cells[at + 1]! / 255) / 255) * ROOF_DEPTH < y + 1.7
}

/** The place seen from straight above, as heights: rain falls down to there and no further, and what lies below stays dry. */
export function createRoofMap(pixels: number) {
  const target = new WebGLRenderTarget(pixels, pixels, { depthTexture: new DepthTexture(pixels, pixels), minFilter: NearestFilter, magFilter: NearestFilter })
  const camera = new OrthographicCamera(-HALF, HALF, HALF, -HALF, 0, ROOF_DEPTH), plain = new MeshBasicMaterial({ colorWrite: false })
  camera.rotation.x = -Math.PI / 2
  let made = false
  const reading = new WebGLRenderTarget(CELLS, CELLS, { depthBuffer: false })
  const pass = createPass({ uRoofs: bayUniforms.uRoofs }, `varying vec2 vUv; uniform sampler2D uRoofs; void main() { float nearest = 1.0; for (int i = 0; i < 9; i++) nearest = min(nearest, textureLod(uRoofs, vUv + (vec2(i % 3, i / 3) - 1.0) / ${(CELLS * 2).toFixed(1)}, 0.0).r); float v = nearest * 255.0; gl_FragColor = vec4(floor(v) / 255.0, fract(v), 0.0, 1.0); }`)
  return {
    update(gl: WebGLRenderer, scene: Scene, { x, y, z }: Readonly<Vector3>) {
      const { uRoofs, uRoofAt } = bayUniforms, at = uRoofAt.value
      if (made && Math.hypot(at.x - x, at.z - z) < STALE && Math.abs(at.y - ABOVE - y) < 6) return
      made = true
      camera.position.set(x, y + ABOVE, z)
      camera.updateMatrixWorld()
      const hidden: Object3D[] = [], back = gl.getRenderTarget(), shadows = gl.shadowMap.autoUpdate
      scene.traverse((thing) => { if (thing.visible && NO_ROOF.has(thing.name)) hidden.push(thing) })
      for (const thing of hidden) thing.visible = false
      gl.shadowMap.autoUpdate = false
      scene.overrideMaterial = plain
      gl.setRenderTarget(target)
      gl.clear()
      gl.render(scene, camera)
      gl.setRenderTarget(back)
      scene.overrideMaterial = null
      gl.shadowMap.autoUpdate = shadows
      for (const thing of hidden) thing.visible = true
      uRoofs.value = target.depthTexture
      at.set(x, y + ABOVE, z, HALF)
      gl.setRenderTarget(reading)
      pass.draw(gl)
      const cells = new Uint8Array(CELLS * CELLS * 4), read = gl.readRenderTargetPixelsAsync(reading, 0, 0, CELLS, CELLS, cells)
      gl.setRenderTarget(back)
      read.then(() => { Object.assign(known, { x, y: y + ABOVE, z, cells }) }).catch(() => { /* the page is closing */ })
    },
    dispose() { bayUniforms.uRoofs.value = null; bayUniforms.uRoofAt.value.w = 0; known.cells = null; for (const thing of [target, plain, reading, pass]) thing.dispose() },
  }
}
