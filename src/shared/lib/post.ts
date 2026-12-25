import { DepthTexture, HalfFloatType, Mesh, NoBlending, OrthographicCamera, PlaneGeometry, ShaderMaterial, WebGLRenderTarget, type IUniform, type WebGLRenderer } from 'three'

// Tools for drawing the scene into a picture first and then changing that picture as a whole.

/** Holds the scene in linear light together with its depth. */
export function createSceneTarget(width: number, height: number) {
  return new WebGLRenderTarget(width, height, { type: HalfFloatType, samples: 4, depthTexture: new DepthTexture(width, height) })
}

const camera = new OrthographicCamera(-1, 1, 1, -1, 0, 1), plane = new PlaneGeometry(2, 2)

export function createPass(uniforms: Record<string, IUniform>, fragmentShader: string) {
  const material = new ShaderMaterial({
    uniforms: { uFlip: { value: false }, ...uniforms },
    vertexShader: 'uniform bool uFlip; varying vec2 vUv; void main() { vUv = uFlip ? vec2(uv.x, 1.0 - uv.y) : uv; gl_Position = vec4(position.xy, 0.0, 1.0); }',
    fragmentShader, depthTest: false, depthWrite: false, blending: NoBlending, toneMapped: false,
  })
  const mesh = new Mesh(plane, material)
  mesh.frustumCulled = false
  return {
    uniforms: material.uniforms as Record<string, IUniform>,
    draw: (gl: WebGLRenderer) => gl.render(mesh, camera),
    dispose: () => material.dispose(),
  }
}
export type Pass = ReturnType<typeof createPass>

/** Draws a pass at the given size and hands it over as a canvas, without waiting for the graphics card. */
export async function passToCanvas(gl: WebGLRenderer, pass: Pass, width: number, height: number): Promise<HTMLCanvasElement> {
  const target = new WebGLRenderTarget(width, height, { depthBuffer: false }), before = gl.getRenderTarget()
  pass.uniforms.uFlip!.value = true                                // pictures start at the top, textures at the bottom
  gl.setRenderTarget(target)
  pass.draw(gl)
  gl.setRenderTarget(before)
  pass.uniforms.uFlip!.value = false

  const pixels = new Uint8Array(width * height * 4)
  try {
    await gl.readRenderTargetPixelsAsync(target, 0, 0, width, height, pixels)
  } finally {
    target.dispose()
  }
  const canvas = document.createElement('canvas')
  canvas.width = width
  canvas.height = height
  canvas.getContext('2d')!.putImageData(new ImageData(new Uint8ClampedArray(pixels.buffer), width, height), 0, 0)
  return canvas
}

export const toJpeg = (canvas: HTMLCanvasElement, quality = 0.92) => new Promise<Blob>((resolve, reject) => canvas.toBlob((blob) => (blob ? resolve(blob) : reject(new Error('The picture could not be encoded'))), 'image/jpeg', quality))

/** Shared by every pass. `finish` does what three.js does on its way to the screen. */
export const postGlsl = /* glsl */ `
  varying vec2 vUv;
  uniform sampler2D tColor, tDepth;
  uniform vec2 uSize, uRange;                                      // size in pixels; near and far plane

  // Reads a texel without mipmaps, which is the only kind of lookup allowed inside loops.
  vec4 at(sampler2D map, vec2 uv) { return textureLod(map, uv, 0.0); }
  float hash(vec2 p) {
    vec3 q = fract(vec3(p.xyx) * 0.1031);
    q += dot(q, q.yzx + 33.33);
    return fract((q.x + q.y) * q.z);
  }
  float noise(vec2 p) {
    vec2 i = floor(p), f = fract(p), u = f * f * (3.0 - 2.0 * f);
    return mix(mix(hash(i), hash(i + vec2(1, 0)), u.x), mix(hash(i + vec2(0, 1)), hash(i + vec2(1, 1)), u.x), u.y);
  }
  float fbm(vec2 p) {
    float sum = 0.0, weight = 0.5;
    for (int i = 0; i < 4; i++) { sum += noise(p) * weight; p = p * 2.03 + 17.1; weight *= 0.5; }
    return sum;
  }
  float luma(vec3 c) { return dot(c, vec3(0.2126, 0.7152, 0.0722)); }

  /** Metres from the camera. */
  float distanceAt(vec2 uv) {
    float d = at(tDepth, uv).x;
    return uRange.x * uRange.y / (uRange.y - (uRange.y - uRange.x) * d);
  }
  vec3 finish(vec3 color) {                                        // neutral tone mapping, then sRGB
    float low = min(color.r, min(color.g, color.b)), offset = low < 0.08 ? low - 6.25 * low * low : 0.04;
    color -= offset;
    float peak = max(color.r, max(color.g, color.b));
    if (peak >= 0.76) {
      float after = 1.0 - 0.0576 / (peak + 0.24 - 0.76);
      color *= after / peak;
      color = mix(color, vec3(after), 1.0 - 1.0 / (0.15 * (peak - after) + 1.0));
    }
    color = clamp(color, 0.0, 1.0);
    return mix(1.055 * pow(color, vec3(1.0 / 2.4)) - 0.055, color * 12.92, lessThanEqual(color, vec3(0.0031308)));
  }
  vec3 shown(vec2 uv) { return finish(at(tColor, uv).rgb); }
`
