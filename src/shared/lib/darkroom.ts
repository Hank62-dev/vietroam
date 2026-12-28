import { HalfFloatType, LinearFilter, Vector2, WebGLRenderTarget, type Camera, type PerspectiveCamera, type Scene, type WebGLRenderer } from 'three'
import { createPass, createSceneTarget, postGlsl } from './post'

// Between the scene and the picture: the soft dark in corners where little light gets in, and the glow around very bright spots.

const LEVELS = 5

/** Ambient occlusion: how much of the half sphere above each point is taken up by its surroundings. */
const CORNERS = /* glsl */ `
  ${postGlsl}
  uniform vec2 uLens;                                               // half the width and height of the view at 1 m
  vec3 placeAt(vec2 uv) { float d = distanceAt(uv); return vec3((uv * 2.0 - 1.0) * uLens * d, -d); }
  void main() {
    vec3 p = placeAt(vUv);
    if (-p.z > 160.0) { gl_FragColor = vec4(1.0, -p.z, 0.0, 1.0); return; }
    vec2 e = 1.0 / uSize;
    vec3 l = p - placeAt(vUv - vec2(e.x, 0.0)), r = placeAt(vUv + vec2(e.x, 0.0)) - p, b = p - placeAt(vUv - vec2(0.0, e.y)), t = placeAt(vUv + vec2(0.0, e.y)) - p;
    vec3 n = normalize(cross(abs(l.z) < abs(r.z) ? l : r, abs(b.z) < abs(t.z) ? b : t));
    float reach = clamp(-p.z * 0.09, 0.45, 2.6), size = min(reach / (-p.z * uLens.y * 2.0), 0.22), sum = 0.0;
    vec2 cell = mod(gl_FragCoord.xy, 4.0);
    float turn = (cell.x + cell.y * 4.0) / 16.0 * 6.2831853, start = fract((cell.x * 4.0 + cell.y) * 0.4375);
    for (int i = 0; i < 12; i++) {
      float far = (float(i) + start) / 12.0, angle = turn + float(i) * 2.39996;
      vec3 q = placeAt(vUv + vec2(cos(angle) * uSize.y / uSize.x, sin(angle)) * size * far * far + e * vec2(cos(angle), sin(angle))) - p;
      float d = dot(q, q);
      sum += max(dot(q, n) - 0.012 * -p.z * 0.1 - 0.01, 0.0) / (d + 0.02) * max(1.0 - d / (reach * reach), 0.0);
    }
    gl_FragColor = vec4(clamp(1.0 - sum * reach * 0.30, 0.0, 1.0), -p.z, 0.0, 1.0);
  }
`
const SHRINK = /* glsl */ `
  varying vec2 vUv; uniform sampler2D tFrom; uniform vec2 uStep; uniform float uFirst;
  vec3 get(float x, float y) { vec3 c = min(texture2D(tFrom, vUv + vec2(x, y) * uStep).rgb, vec3(24.0)); return uFirst > 0.5 ? c / (1.0 + max(c.r, max(c.g, c.b)) * 0.25) : c; }
  void main() {
    vec3 sum = get(0.0, 0.0) * 4.0 + get(-1.0, -1.0) + get(1.0, -1.0) + get(-1.0, 1.0) + get(1.0, 1.0);
    gl_FragColor = vec4(max(sum / 8.0, 0.0), 1.0);
  }
`
const GROW = /* glsl */ `
  varying vec2 vUv; uniform sampler2D tFrom, tSame; uniform vec2 uStep;
  vec3 get(float x, float y) { return texture2D(tFrom, vUv + vec2(x, y) * uStep).rgb; }
  void main() {
    vec3 wide = (get(-1.0, 0.0) + get(1.0, 0.0) + get(0.0, -1.0) + get(0.0, 1.0)) / 6.0 + (get(-1.0, -1.0) + get(1.0, -1.0) + get(-1.0, 1.0) + get(1.0, 1.0)) / 12.0;
    gl_FragColor = vec4(mix(texture2D(tSame, vUv).rgb, wide, 0.62), 1.0);
  }
`
/** Averages the 4 x 4 pattern of the corners, but not across the edge of a thing. At half size, where they were found. */
const SOFTEN = /* glsl */ `
  varying vec2 vUv; uniform sampler2D tFrom; uniform vec2 uStep;
  void main() {
    float here = textureLod(tFrom, vUv, 0.0).y, sum = 0.0, weight = 0.0001;
    for (int x = -1; x <= 2; x++) for (int y = -1; y <= 2; y++) {
      vec2 c = textureLod(tFrom, vUv + (vec2(float(x), float(y)) - 0.5) * uStep, 0.0).xy;
      float w = max(1.0 - abs(c.y - here) / (0.04 * here + 0.05), 0.0);
      sum += c.x * w; weight += w;
    }
    gl_FragColor = vec4(weight > 0.01 ? sum / weight : 1.0, here, 0.0, 1.0);
  }
`
const COMBINE = /* glsl */ `
  ${postGlsl}
  uniform sampler2D tCorners, tGlow; uniform vec2 uCornerStep; uniform float uCorners;
  void main() {
    vec3 color = max(at(tColor, vUv).rgb, 0.0);
    if (uCorners > 0.0) {
      // The four nearest of them, without those that belong to something else.
      float here = distanceAt(vUv), sum = 0.0, weight = 0.0001;
      for (int x = 0; x < 2; x++) for (int y = 0; y < 2; y++) {
        vec2 c = at(tCorners, vUv + (vec2(float(x), float(y)) - 0.5) * uCornerStep).xy;
        float w = max(1.0 - abs(c.y - here) / (0.04 * here + 0.05), 0.0);
        sum += c.x * w; weight += w;
      }
      float open_ = mix(1.0, weight > 0.01 ? sum / weight : 1.0, uCorners * smoothstep(160.0, 60.0, here));
      // Bright surfaces throw light back into their own corners.
      color *= max(vec3(open_), vec3(1.0) - (1.0 - open_) * (1.0 - min(color, 0.6) * 0.5));
    }
    color = mix(color, texture2D(tGlow, vUv).rgb, 0.055);
    gl_FragColor = vec4(color, 1.0);
  }
`

/** `corners` costs the most and is left out on weak machines. */
export function createDarkroom({ corners = true, samples = 4 } = {}) {
  const target = createSceneTarget(16, 16, samples), soft = () => new WebGLRenderTarget(8, 8, { type: HalfFloatType, minFilter: LinearFilter, magFilter: LinearFilter, depthBuffer: false })
  const occluded = soft(), softened = soft(), out = soft(), small = Array.from({ length: LEVELS }, soft), wide = Array.from({ length: LEVELS - 1 }, soft)
  const shared = { tColor: { value: target.texture }, tDepth: { value: target.depthTexture }, uSize: { value: new Vector2() }, uRange: { value: new Vector2() } }
  const cornerSize = new Vector2(), find = createPass({ ...shared, uSize: { value: cornerSize }, uLens: { value: new Vector2() } }, CORNERS)
  const shrink = createPass({ tFrom: { value: null }, uStep: { value: new Vector2() }, uFirst: { value: 0 } }, SHRINK), grow = createPass({ tFrom: { value: null }, tSame: { value: null }, uStep: { value: new Vector2() } }, GROW)
  const soften = createPass({ tFrom: { value: occluded.texture }, uStep: { value: new Vector2() } }, SOFTEN)
  const combine = createPass({ ...shared, tCorners: { value: softened.texture }, tGlow: { value: wide[0]!.texture }, uCornerStep: { value: new Vector2() }, uCorners: { value: corners ? 0.92 : 0 } }, COMBINE)

  function resize(width: number, height: number) {
    if (target.width === width && target.height === height) return
    target.setSize(width, height)
    out.setSize(width, height)
    cornerSize.set(Math.max(width >> 1, 1), Math.max(height >> 1, 1))
    occluded.setSize(cornerSize.x, cornerSize.y)
    softened.setSize(cornerSize.x, cornerSize.y)
    for (const [i, level] of small.entries()) level.setSize(Math.max(width >> (i + 1), 1), Math.max(height >> (i + 1), 1))
    for (const [i, level] of wide.entries()) level.setSize(small[i]!.width, small[i]!.height)
  }

  return {
    texture: out.texture,
    depth: target.depthTexture!,
    /** Asks for every shader of the scene and of the steps after it. */
    ask(gl: WebGLRenderer, scene: Scene, camera: Camera) {
      const before = gl.getRenderTarget()
      gl.setRenderTarget(target)
      gl.compile(scene, camera)
      gl.setRenderTarget(before)
      for (const pass of [shrink, grow, combine, ...(corners ? [find, soften] : [])]) pass.ask(gl)
    },
    /** Draws the scene in linear light, ready for a last pass that ends with `finish`. */
    expose(gl: WebGLRenderer, scene: Scene, camera: Camera, width: number, height: number) {
      const before = gl.getRenderTarget(), { near, far, fov, aspect } = camera as PerspectiveCamera, half = Math.tan((fov * Math.PI) / 360)
      resize(width, height)
      shared.uSize.value.set(width, height)
      shared.uRange.value.set(near, far)
      gl.setRenderTarget(target)
      gl.render(scene, camera)
      if (corners) {
        ;(find.uniforms.uLens!.value as Vector2).set(half * aspect, half)
        gl.setRenderTarget(occluded)
        find.draw(gl)
        ;(soften.uniforms.uStep!.value as Vector2).set(1 / cornerSize.x, 1 / cornerSize.y)
        gl.setRenderTarget(softened)
        soften.draw(gl)
        ;(combine.uniforms.uCornerStep!.value as Vector2).set(1 / cornerSize.x, 1 / cornerSize.y)
      }
      for (const [i, level] of small.entries()) {
        const from = i ? small[i - 1]! : target
        shrink.uniforms.tFrom!.value = from.texture
        shrink.uniforms.uFirst!.value = i ? 0 : 1
        ;(shrink.uniforms.uStep!.value as Vector2).set(1 / from.width, 1 / from.height)
        gl.setRenderTarget(level)
        shrink.draw(gl)
      }
      for (let i = LEVELS - 2; i >= 0; i--) {
        const from = i === LEVELS - 2 ? small[LEVELS - 1]! : wide[i + 1]!
        grow.uniforms.tFrom!.value = from.texture
        grow.uniforms.tSame!.value = small[i]!.texture
        ;(grow.uniforms.uStep!.value as Vector2).set(1 / from.width, 1 / from.height)
        gl.setRenderTarget(wide[i]!)
        grow.draw(gl)
      }
      gl.setRenderTarget(out)
      combine.draw(gl)
      gl.setRenderTarget(before)
    },
    dispose() { for (const thing of [target, occluded, softened, out, ...small, ...wide, find, soften, shrink, grow, combine]) thing.dispose() },
  }
}
export type Darkroom = ReturnType<typeof createDarkroom>
