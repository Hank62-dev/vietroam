import { AdditiveBlending, ShaderMaterial, type IUniform } from 'three'
import { SURFACE } from '@/shared/lib/mesh-kit'
import { AQUARIUM } from '../lib/aquarium'
import { bayUniforms } from '@/shared/nature/shaders/common'

// The aquarium has light of its own at every hour, so none of this asks what time it is outside.

const { at: [X, Y, Z], gallery, tunnel, pane, drum, wide, niche } = AQUARIUM, f = (value: number) => value.toFixed(3)
const kind = (name: keyof typeof SURFACE) => `abs(vSurface.x - ${SURFACE[name]}.0) < 0.5`

const waterGlsl = /* glsl */ `
  uniform float uTime; uniform sampler2D uFoam;
  const vec3 ORIGIN = vec3(${f(X)}, ${f(Y)}, ${f(Z)});
  /** Nets of light that small waves throw on everything below. */
  float nets(vec2 p) { return min(texture2D(uFoam, p * 0.11 + uTime * vec2(0.012, 0.008)).g, texture2D(uFoam, p.yx * 0.137 - uTime * vec2(0.010, -0.011)).g); }
  /** What endless water looks like, at a height above the floor. */
  vec3 depths(float y) { return mix(vec3(0.004, 0.045, 0.17), vec3(0.03, 0.33, 0.62), smoothstep(0.0, 8.5, y)); }
  /** Lamps above the water, the nets they throw, and the blue that swallows whatever is far away. */
  vec3 inWater(vec3 color, vec3 at, vec3 normal, float shine) {
    float up = normal.y * 0.5 + 0.5, away = distance(at + ORIGIN, cameraPosition), light = nets(at.xz + at.y * 0.35);
    vec3 lit = color * (vec3(0.10, 0.30, 0.42) + up * vec3(0.50, 0.68, 0.72) * (0.55 + 3.4 * light * smoothstep(0.2, 0.9, up)));
    lit += shine * light * 2.0 * vec3(0.7, 0.95, 1.0);
    return mix(depths(at.y + 1.0) * 0.9, lit * exp(-away * vec3(0.060, 0.012, 0.006)), exp(-away * 0.036));
  }
`
const uniforms: Record<string, IUniform> = bayUniforms

const plainVertex = /* glsl */ `
  attribute vec3 surface; varying vec3 vPaint, vSurface, vAt, vSide; uniform float uTime;
  void main() {
    vec3 p = position;
    if (abs(surface.x - ${SURFACE.leaves}.0) < 0.5) p.xz += 0.09 * max(p.y - 0.5, 0.0) * vec2(sin(uTime * 0.9 + p.x + p.y), cos(uTime * 0.7 + p.z));
    vPaint = color; vSurface = surface; vAt = p; vSide = normal;
    gl_Position = projectionMatrix * viewMatrix * modelMatrix * vec4(p, 1.0);
  }`

/** Sand, reef, and the far walls of the tanks, which are painted as open water with shafts of light. */
export const reefMaterial = new ShaderMaterial({
  uniforms, vertexColors: true, vertexShader: plainVertex,
  fragmentShader: /* glsl */ `
    varying vec3 vPaint, vSurface, vAt, vSide; ${waterGlsl}
    void main() {
      vec3 normal = normalize(vSide), color;
      if (${kind('lamp')}) {
        // The surface from below: bright where the lamps shine through
        float light = nets(vAt.xz * 0.8), lamp = smoothstep(4.0, 0.3, length(fract(vAt.xz / vec2(9.0, 8.0)) * vec2(9.0, 8.0) - vec2(4.5, 4.0) + (light - 0.3) * 3.0)), away = distance(vAt + ORIGIN, cameraPosition);
        color = mix(depths(8.0), vec3(0.10, 0.48, 0.74) + light * vec3(0.7, 1.1, 1.2) + lamp * vec3(0.9, 1.15, 1.2) * (0.4 + light * 2.0), exp(-away * 0.035));
      } else if (${kind('glass')}) {
        float turn = atan(vAt.x, vAt.z - ${f(drum.z)}) * 3.0 + vAt.x * 0.5 + vAt.z * 0.5, shafts = smoothstep(0.45, 1.0, texture2D(uFoam, vec2(turn * 0.05 + vAt.y * 0.012, uTime * 0.004)).b);
        color = depths(vAt.y) + shafts * vec3(0.03, 0.16, 0.22) * smoothstep(0.5, 7.0, vAt.y) + nets(vec2(turn, vAt.y)) * vec3(0.01, 0.07, 0.10);
      } else color = inWater(vPaint, vAt, normal, 0.0);
      gl_FragColor = vec4(color, 1.0);
    }`,
})

/** Fish that find their own way: \`path\` is the middle and the half axes of an oval, \`swim\` is height, pace, phase and size. */
export const createFishMaterial = (flap: boolean, long: number, silver: number) => new ShaderMaterial({
  uniforms, vertexColors: true,
  vertexShader: /* glsl */ `
    attribute vec4 path, swim; varying vec3 vPaint, vAt, vSide; uniform float uTime;
    void main() {
      float turn = swim.z + uTime * swim.y, way = sign(swim.y), s, c; s = sin(turn); c = cos(turn);
      vec3 middle = vec3(path.x + path.z * c, swim.x + 0.14 * sin(uTime * 0.5 + swim.z * 7.0), path.y + path.w * s);
      vec2 run = vec2(-path.z * s, path.w * c) * way; float fast = length(run); run /= fast;
      float pace = fast * abs(swim.y), beat = uTime * (2.0 + 2.2 * pace / ${f(long)}) + swim.z * 9.0;
      vec3 p = position * swim.w, n = normal;
      ${flap
    ? `float wing = abs(position.z); p.y += swim.w * wing * wing * 0.62 * sin(uTime * 2.3 + swim.z - wing * 1.4);`
    : `float back = 0.5 - position.x / ${f(long)}, bend = sin(beat - back * 4.2); p.z += swim.w * ${f(long)} * bend * (0.015 + 0.09 * back * back); n.x += 0.35 * back * cos(beat - back * 4.2) * n.z;`}
      vec3 ahead = vec3(run.x, 0.0, run.y), side = vec3(-run.y, 0.0, run.x);
      vPaint = color; vSide = ahead * n.x + vec3(0.0, n.y, 0.0) + side * n.z;
      vAt = middle + ahead * p.x + vec3(0.0, p.y, 0.0) + side * p.z;
      gl_Position = projectionMatrix * viewMatrix * vec4(vAt + vec3(${f(X)}, ${f(Y)}, ${f(Z)}), 1.0);
    }`,
  fragmentShader: /* glsl */ `
    varying vec3 vPaint, vAt, vSide; ${waterGlsl}
    void main() {
      vec3 normal = normalize(vSide), eye = normalize(cameraPosition - vAt - ORIGIN); if (!gl_FrontFacing) normal = -normal;
      gl_FragColor = vec4(inWater(vPaint, vAt, normal, ${f(silver)} * (0.3 + pow(max(dot(normal, normalize(eye + vec3(0.0, 1.0, 0.0))), 0.0), 6.0))), 1.0);
    }`,
})

const LIGHTS: [at: number[], color: string][] = [
  ...[-5, 0, 5].map((x): [number[], string] => [[x, 2.7, gallery.deep - 0.4], 'vec3(0.10, 0.42, 0.72) * 5.0']), ...[-1, 1].map((side): [number[], string] => [[side * (drum.radius + 0.3), 2.7, drum.z - 1.2], 'vec3(0.06, 0.30, 0.78) * 4.2']),
  ...[-1, 1].flatMap((side) => [...AQUARIUM.ovals.map(({ z, y }): [number[], string] => [[side * (wide / 2 - niche - 0.5), y, z], 'vec3(0.16, 0.42, 0.52) * 2.2']), [[side * 11.5, 4.7, 5.4], 'vec3(0.5, 0.72, 0.85) * 3.0'] as [number[], string]]), [[0, 2.6, -1.2], 'vec3(1.0, 0.86, 0.66) * 2.2'],
]
/** The dark rooms: every bit of light comes from the water, a few lamps, and the open door. */
export const roomMaterial = new ShaderMaterial({
  uniforms, vertexColors: true, side: 2, vertexShader: plainVertex,
  fragmentShader: /* glsl */ `
    varying vec3 vPaint, vSurface, vAt, vSide; ${waterGlsl}
    float hash(vec2 p) { vec3 q = fract(vec3(p.xyx) * 0.1031); q += dot(q, q.yzx + 33.33); return fract((q.x + q.y) * q.z); }
    void main() {
      vec3 normal = normalize(vSide), color = vPaint, light = vec3(0.03, 0.075, 0.125), to; float d2, shine = 0.0;
      if (dot(normal, cameraPosition - vAt - ORIGIN) < 0.0) normal = -normal;
      if (${kind('lamp')}) { gl_FragColor = vec4(color * 1.5, 1.0); return; }
      bool tunnel = vAt.z > ${f(gallery.deep + 0.28)};
      if (tunnel) {
        light += (0.45 + 0.55 * max(normal.y, 0.0)) * vec3(0.05, 0.22, 0.34) * (0.6 + 2.6 * nets(vAt.xz * 1.4 + vAt.y));
        // Lamps at the foot of both walls, every twelfth of the way
        vec2 from = vAt.xz - vec2(0.0, ${f(gallery.deep)}); float share = (floor(clamp(atan(from.y, from.x) / 3.14159 * 12.0, 0.0, 11.99)) + 0.5) / 12.0 * 3.14159;
        for (float side = -1.0; side < 2.0; side += 2.0) {
          to = vec3(cos(share), 0.0, sin(share)) * (${f(tunnel.radius)} + side * ${f(tunnel.half - 0.16)}) + vec3(0.0, 0.26, ${f(gallery.deep)}) - vAt; d2 = dot(to, to);
          light += vec3(1.0, 0.62, 0.28) * 0.075 * max(dot(normal, to) * inversesqrt(d2) * 0.7 + 0.3, 0.0) / (d2 + 0.05);
        }
      } else {
        ${LIGHTS.map(([at, tone]) => `to = vec3(${at.map(f).join(', ')}) - vAt; d2 = dot(to, to); light += ${tone} * max(dot(normal, to) * inversesqrt(d2) * 0.8 + 0.2, 0.0) / (d2 + 2.5) * 0.85;`).join('\n        ')}
      }
      if (${kind('tiles')}) {
        // Polished terrazzo in two tones that meet in a long wave, with the water mirrored in it
        vec2 p = vAt.xz * 34.0, chip = floor(p); float r = hash(chip), speck = step(0.80, r) * smoothstep(0.5, 0.2, length(fract(p) - 0.5)) * (1.0 - smoothstep(0.3, 1.2, fwidth(p.x)));
        color *= mix(0.55, 1.15, smoothstep(-0.03, 0.03, sin(vAt.x * 0.42 + 0.6) * 2.1 + vAt.z - 5.2)); color = mix(color, vec3(0.75, 0.82, 0.86) * fract(r * 17.0), speck * 0.6);
        vec3 look = normalize(vAt + ORIGIN - cameraPosition), back = vec3(look.x, -look.y, look.z); float glance = 0.05 + 0.75 * pow(1.0 - max(-look.y, 0.0), 4.0);
        if (tunnel) color = color * light + glance * (depths(5.0) * 0.7 + nets(vAt.xz + back.xz * 3.0) * 0.3);
        else {
          float reach = (${f(gallery.deep)} - vAt.z) / max(back.z, 0.001); vec2 hit = vec2(vAt.x + back.x * reach, back.y * reach);
          float seen = step(0.0, back.z) * smoothstep(${f(pane.wide / 2 + 0.3)}, ${f(pane.wide / 2 - 0.5)}, abs(hit.x)) * smoothstep(${f(pane.low - 0.3)}, ${f(pane.low + 0.4)}, hit.y) * smoothstep(${f(pane.high + 0.5)}, ${f(pane.high - 0.4)}, hit.y);
          vec2 ray = normalize(back.xz + 1e-5), rel = vec2(0.0, ${f(drum.z)}) - vAt.xz; float near = dot(rel, ray), miss = length(rel - ray * near), high = back.y / length(back.xz) * near;
          float drum = step(0.0, near) * smoothstep(${f(drum.radius)}, ${f(drum.radius - 0.4)}, miss) * smoothstep(${f(drum.low)}, ${f(drum.low + 0.5)}, high) * smoothstep(${f(drum.high)}, ${f(drum.high - 0.5)}, high);
          color = color * light + glance * (mix(seen * depths(hit.y + 2.0) * 1.3, depths(high + 1.0) * 1.2, drum) + vec3(0.004, 0.012, 0.022));
        }
        gl_FragColor = vec4(color, 1.0);
        return;
      }
      if (${kind('steel')}) { vec3 half_ = normalize(normalize(cameraPosition - vAt - ORIGIN) + vec3(0.0, 1.0, 0.0)); color = color * light + vec3(0.25, 0.5, 0.62) * pow(max(dot(normal, half_), 0.0), 24.0); }
      else color *= light;
      gl_FragColor = vec4(color, 1.0);
    }`,
})

/** Thick glass: hardly there when one looks straight through, a cool gleam at a slant. */
export const glassMaterial = new ShaderMaterial({
  uniforms, vertexColors: true, transparent: true, depthWrite: false, blending: AdditiveBlending, side: 2, vertexShader: plainVertex,
  fragmentShader: /* glsl */ `
    varying vec3 vPaint, vSurface, vAt, vSide; ${waterGlsl}
    void main() {
      vec3 eye = normalize(cameraPosition - vAt - ORIGIN); float slant = pow(1.0 - abs(dot(normalize(vSide), eye)), 4.0);
      gl_FragColor = vec4(vec3(0.10, 0.30, 0.40) * slant * (0.6 + 1.2 * nets(vAt.xz * 0.6 + vAt.y)), 1.0);
    }`,
})
