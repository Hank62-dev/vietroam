import { BackSide, HalfFloatType, LinearFilter, Mesh, PMREMGenerator, RepeatWrapping, Scene, ShaderMaterial, SphereGeometry, Vector3, WebGLRenderTarget, type Material, type Texture, type WebGLRenderer } from 'three'
import { createPass } from '@/shared/lib/post'
import { ask } from '@/shared/lib/shaders'
import { bayUniforms, skyMapGlsl } from '../shaders/common'
import { SKY_MAP } from '../shaders/sky-map'
import { moonDirection } from './daylight'
import { sunDirection } from './atmosphere'

/** Hours after which the light on things is worked out again. */
const STEP = 0.07

/** three.js makes the shaders for soft reflections only at the moment it needs them. This lets it go through the motions without drawing, to get hold of them early. */
function askForReflections(gl: WebGLRenderer, generator: PMREMGenerator) {
  const drawer = (generator as unknown as { _cubeMapGenerator?: { render: (target: unknown, level: number, material: Material) => void } })._cubeMapGenerator
  if (!drawer) return
  const draw = drawer.render, wanted = new Set<Material>()
  drawer.render = (_, __, material) => { wanted.add(material) }
  generator.fromScene(new Scene(), 0, 0.1, 50).dispose()
  drawer.render = draw
  for (const material of wanted) ask(gl, material)
}

/**
 * The sky as a picture. It is painted in the background a few rows per frame, and each new one takes over slowly,
 * so that slow clouds cost next to nothing. Water, haze and every shiny surface reflect the same picture.
 */
export function createSkyMap(width: number, height: number, rows: number) {
  const target = () => new WebGLRenderTarget(width, height, { type: HalfFloatType, minFilter: LinearFilter, magFilter: LinearFilter, wrapS: RepeatWrapping, depthBuffer: false })
  let shown = target(), before = target(), next = target()
  const uniforms = { uTrueSun: { value: new Vector3() }, uMoon: { value: new Vector3() }, uClock: { value: 0 }, uNight: bayUniforms.uNight }
  const pass = createPass(uniforms, SKY_MAP)
  let row = -1, ready = false, first = true, aimedAt = NaN, litAt = NaN
  let light: WebGLRenderTarget | null = null, generator: PMREMGenerator | null = null

  // The sky with a sandy, sunlit ground below it, as seen by things that reflect their surroundings.
  const around = new Scene(), dome = new ShaderMaterial({
    uniforms: { uSky: { value: null as Texture | null }, uGround: { value: new Vector3() }, uEye: bayUniforms.uEye, uRain: bayUniforms.uRain, uAmbient: bayUniforms.uAmbient }, side: BackSide, depthWrite: false, toneMapped: false,
    vertexShader: 'varying vec3 vDir; void main() { vDir = position; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }',
    fragmentShader: `varying vec3 vDir; uniform sampler2D uSky; uniform vec3 uGround, uAmbient; uniform float uEye, uRain; ${skyMapGlsl}
      void main() { vec3 dir = normalize(vDir), sky = min(textureLod(uSky, skyUv(dir), 0.0).rgb, vec3(12.0)) * uEye; sky = mix(sky, uAmbient * 0.85, uRain * 0.95); gl_FragColor = vec4(mix(uGround, sky, smoothstep(-0.03, 0.01, dir.y)), 1.0); }`,
  })
  around.add(new Mesh(new SphereGeometry(10, 32, 16), dome))

  const aim = (hour: number, clock: number) => {
    sunDirection(hour, uniforms.uTrueSun.value)
    moonDirection(hour, uniforms.uMoon.value)
    uniforms.uClock.value = clock
  }
  const paint = (gl: WebGLRenderer, to: WebGLRenderTarget, from: number, count: number) => {
    const back = gl.getRenderTarget(), clear = gl.autoClear
    gl.autoClear = false
    to.scissorTest = true
    to.scissor.set(0, from, width, count)
    gl.setRenderTarget(to)
    pass.draw(gl)
    gl.setRenderTarget(back)
    gl.autoClear = clear
  }
  // In slices, because one long job would make the graphics card stop everything else.
  const whole = (gl: WebGLRenderer, to: WebGLRenderTarget) => { for (let from = 0; from < height; from += 64) paint(gl, to, from, Math.min(64, height - from)) }
  const show = () => { bayUniforms.uSky.value = shown.texture; bayUniforms.uSkyBefore.value = before.texture }

  function shine(gl: WebGLRenderer, scene: Scene) {
    generator ??= new PMREMGenerator(gl)
    dome.uniforms.uSky!.value = shown.texture
    const { uAmbient, uSunColor, uSun } = bayUniforms, sun = uSunColor.value, sky = uAmbient.value, high = Math.max(uSun.value.y, 0)
    ;(dome.uniforms.uGround!.value as Vector3).set((sun.r * high + sky.r) * 0.3, (sun.g * high + sky.g) * 0.26, (sun.b * high + sky.b) * 0.2)
    const fresh = generator.fromScene(around, 0, 0.1, 50)
    scene.environment = fresh.texture
    light?.dispose()
    light = fresh
  }

  return {
    ask(gl: WebGLRenderer) {
      pass.ask(gl)
      ask(gl, around)
      askForReflections(gl, generator ??= new PMREMGenerator(gl))
    },
    /** Moves the sky on. `night` has to be set in bayUniforms already. */
    update(gl: WebGLRenderer, scene: Scene, hour: number, clock: number) {
      // The first sky, and the one after a jump in time, have to be there at once.
      if (!ready || Math.abs(hour - aimedAt) % 23.5 > 0.5) {
        aim(hour, clock)
        whole(gl, shown)
        ready = first = true
        aimedAt = hour
        litAt = NaN
        row = -1
        bayUniforms.uSkyBlend.value = 1
        show()
      }
      if (row < 0) { aim(hour, clock); aimedAt = hour; row = 0 }
      // When the hours race by, the sky has to keep up.
      const count = Math.min(Math.abs(hour - aimedAt) > 0.12 ? rows * 10 : rows, height - row)
      paint(gl, next, row, count)
      row += count
      bayUniforms.uSkyBlend.value = first ? 1 : row / height
      if (row >= height) {
        [before, shown, next] = [shown, next, before]
        bayUniforms.uSkyBlend.value = 0
        first = false
        show()
        row = -1
      }
      if (!(Math.abs(hour - litAt) < STEP)) { litAt = hour; shine(gl, scene) }
    },
    /** A whole sky at once, for a picture made at another hour. Returns a function that brings the present back. */
    visit(gl: WebGLRenderer, scene: Scene, hour: number) {
      const other = target(), { uSky, uSkyBefore, uSkyBlend } = bayUniforms, was = [uSky.value, uSkyBefore.value, uSkyBlend.value, shown] as const
      aim(hour, 40)
      whole(gl, other)
      uSky.value = uSkyBefore.value = other.texture
      shown = other
      shine(gl, scene)
      row = -1
      return () => {
        shown = was[3]
        uSky.value = was[0]; uSkyBefore.value = was[1]; uSkyBlend.value = was[2]
        shine(gl, scene)
        other.dispose()
      }
    },
    dispose() {
      for (const thing of [shown, before, next, light, generator, pass, dome]) thing?.dispose()
    },
  }
}
export type SkyMap = ReturnType<typeof createSkyMap>
