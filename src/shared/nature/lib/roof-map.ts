import { DepthTexture, MeshBasicMaterial, NearestFilter, OrthographicCamera, WebGLRenderTarget, type Object3D, type Scene, type Vector3, type WebGLRenderer } from 'three'
import { LAYER } from '@/shared/config/scene'
import { bayUniforms, ROOF_DEPTH } from '../shaders/common'

/** Metres from the middle to the edge, how far above the eye it looks from, and how far one may walk before it is made anew. */
const HALF = 28, ABOVE = 45, STALE = 7
/** What never keeps the rain off. */
export const SKY = 'sky'
const NO_ROOF = new Set<string>([LAYER.avatar, LAYER.people, LAYER.guides, SKY])

/** The place seen from straight above, as heights: rain falls down to there and no further, and what lies below stays dry. */
export function createRoofMap(pixels: number) {
  const target = new WebGLRenderTarget(pixels, pixels, { depthTexture: new DepthTexture(pixels, pixels), minFilter: NearestFilter, magFilter: NearestFilter })
  const camera = new OrthographicCamera(-HALF, HALF, HALF, -HALF, 0, ROOF_DEPTH), plain = new MeshBasicMaterial({ colorWrite: false })
  camera.rotation.x = -Math.PI / 2
  let made = false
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
    },
    dispose() { bayUniforms.uRoofs.value = null; bayUniforms.uRoofAt.value.w = 0; target.dispose(); plain.dispose() },
  }
}
