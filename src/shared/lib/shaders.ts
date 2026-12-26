import { Camera, Mesh, PlaneGeometry, WebGLRenderTarget, type Material, type Object3D, type WebGLRenderer } from 'three'

// The card translates shaders beside the page, but whoever draws with one that is not finished stands still until it is.
// So everything is asked for early, and drawn once it is there.

const anything = new PlaneGeometry(1, 1), nowhere = new Camera(), inside = new WebGLRenderTarget(1, 1)

/** Asks for the shader of a material without waiting. What goes `toScreen` is a different one from what is drawn into a texture. */
export function ask(gl: WebGLRenderer, what: Material | Object3D, toScreen = false) {
  const before = gl.getRenderTarget()
  gl.setRenderTarget(toScreen ? null : inside)
  gl.compile('isObject3D' in what ? what : new Mesh(anything, what), nowhere)
  gl.setRenderTarget(before)
}

interface Program { isReady: () => boolean }
const programs = (gl: WebGLRenderer) => (gl.info.programs ?? []) as unknown as Program[]
export const shaderCount = (gl: WebGLRenderer) => programs(gl).length

/** Resolves when every shader asked for so far can be used. `onStep` hears the share that is ready. */
export function shadersReady(gl: WebGLRenderer, onStep?: (share: number) => void): Promise<void> {
  return new Promise((resolve) => {
    const look = () => {
      const all = programs(gl), ready = all.filter((program) => program.isReady()).length
      onStep?.(all.length ? ready / all.length : 1)
      if (ready === all.length || gl.getContext().isContextLost()) resolve()
      else setTimeout(look, 30)
    }
    look()
  })
}
