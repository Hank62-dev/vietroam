import { useFrame } from '@react-three/fiber'
import { useMemo } from 'react'
import { MeshStandardMaterial, PlaneGeometry, Vector4 } from 'three'
import { playerView } from '@/entities/player'
import { gameClock } from '@/shared/lib/game-clock'
import { Copies } from '@/shared/nature/Copies'
import { bayUniforms, commonGlsl, outdoorsGlsl } from '@/shared/nature/shaders/common'
import { shoreGlsl } from '@/shared/nature/shaders/shore'
import { surfaceMaterial } from '@/shared/nature/shaders/surface'
import { merge } from '@/shared/lib/mesh-kit'
import { courseOf } from '../kit/fleet'
import { MERE } from './land'
import { FLEET, LILIES, ROWERS } from './layout'
import { lilies } from './models'

/** Places a boat has been to, `STEP` metres apart, and the seconds until the green has closed again. */
const TRACKS = 1 + ROWERS.length, LENGTH = 22, STEP = 1.5, CLOSES = 17, NOWHERE = new Vector4(9999, 9999, -999, 0)
const trail = Array.from({ length: TRACKS * LENGTH }, () => NOWHERE.clone()), box = Array.from({ length: TRACKS }, () => new Vector4(9999, 9999, 9998, 9998))

function createDuckweedMaterial() {
  const material = new MeshStandardMaterial({ color: '#ffffff', fog: false })
  material.onBeforeCompile = (shader) => {
    Object.assign(shader.uniforms, bayUniforms, { uTrail: { value: trail }, uTrailBox: { value: box } })
    shader.vertexShader = shader.vertexShader.replace('#include <common>', '#include <common>\nvarying vec3 vAir;').replace('#include <begin_vertex>', '#include <begin_vertex>\nvAir = (modelMatrix * vec4(position, 1.0)).xyz;')
    shader.fragmentShader = shader.fragmentShader
      .replace('#include <common>', /* glsl */ `#include <common>
        varying vec3 vAir;
        uniform vec4 uTrail[${TRACKS * LENGTH}], uTrailBox[${TRACKS}];
        ${commonGlsl}
        ${shoreGlsl}
        /** How far the green has been pushed aside, 1 in the middle of a fresh track. */
        float parted(vec2 p) {
          float open_ = 0.0;
          for (int b = 0; b < ${TRACKS}; b++) {
            if (any(lessThan(p, uTrailBox[b].xy)) || any(greaterThan(p, uTrailBox[b].zw))) continue;
            for (int i = 0; i < ${LENGTH - 1}; i++) {
              vec4 a = uTrail[b * ${LENGTH} + i], c = uTrail[b * ${LENGTH} + i + 1];
              if (c.w <= 0.0 || a.w <= 0.0) break;
              vec2 way = c.xy - a.xy, to = p - a.xy; float t = clamp(dot(to, way) / max(dot(way, way), 0.001), 0.0, 1.0);
              float age = (uTime - mix(a.z, c.z, t)) / ${CLOSES.toFixed(1)}, half_ = mix(a.w, c.w, t) * (1.0 - age * age) * smoothstep(-0.02, 0.03, age);
              open_ = max(open_, 1.0 - length(to - way * t) / max(half_, 0.01));
            }
          }
          return open_;
        }`)
      .replace('#include <color_fragment>', /* glsl */ `#include <color_fragment>
        vec2 at = vAir.xz; float pixel = max(fwidth(at.x), fwidth(at.y)), close_ = 1.0 - smoothstep(0.004, 0.02, pixel);
        float broad = noise(at * 0.085 + 3.0) * 0.65 + noise(at * 0.31) * 0.35, clumps = noise(at * 2.3) * 0.6 + noise(at * 7.1 + 5.0) * 0.4, open_ = parted(at + (vec2(noise(at * 1.7), noise(at * 1.7 + 40.0)) - 0.5) * 0.7);
        vec2 mere = (at - vec2(${MERE.x.toFixed(1)}, ${MERE.z.toFixed(1)})) / vec2(${MERE.rx.toFixed(1)}, ${MERE.rz.toFixed(1)});
        // Thick everywhere, with a few windows, and torn to islands on the open water
        float cover = smoothstep(0.24, 0.36, broad) + 0.35 - 1.05 * smoothstep(1.02, 0.72, length(mere)) + (clumps - 0.5) * 0.9 - 1.9 * smoothstep(0.0, 0.35, open_);
        if (offShore(at) < -0.3 || cover < 0.34) discard;
        // Three little leaves each, a few millimetres wide; from farther off only their shades are left
        vec2 leaf = at * 95.0, cell = floor(leaf); float own = hash(cell), round_ = length(fract(leaf) - 0.5 - 0.22 * (vec2(hash(cell + 3.0), hash(cell + 9.0)) - 0.5));
        float shade = mix(0.9, mix(1.18, 0.5, smoothstep(0.28, 0.56, round_)) * (0.84 + 0.34 * own), close_);
        vec3 fresh = mix(vec3(0.155, 0.27, 0.028), vec3(0.28, 0.36, 0.05), smoothstep(0.3, 0.75, noise(at * 0.5 + 11.0) * 0.6 + clumps * 0.4)), old = vec3(0.24, 0.15, 0.06);
        diffuseColor.rgb = mix(fresh, old, 0.55 * smoothstep(0.72, 0.86, noise(at * 0.9 + 21.0) * 0.7 + 0.3 * own * close_)) * shade * (0.84 + 0.3 * clumps) * mix(0.72, 1.0, smoothstep(0.34, 0.5, cover));`)
      .replace('#include <roughnessmap_fragment>', 'float roughnessFactor = 0.62;')
      .replace('#include <normal_fragment_maps>', /* glsl */ `normal = normalize((viewMatrix * vec4((clumps - 0.5) * 0.16 + close_ * (own - 0.5) * 0.25, 1.0, (broad - 0.5) * 0.2 + close_ * (round_ - 0.3) * 0.25, 0.0)).xyz);`)
      .replace('#include <opaque_fragment>', outdoorsGlsl)
  }
  return material
}
const duckweed = createDuckweedMaterial()

/** Remembers where a boat is. The newest place comes first. */
function leave(track: number, x: number, z: number, half: number, now: number) {
  const first = trail[track * LENGTH]!, second = trail[track * LENGTH + 1]!
  if (Math.hypot(second.x - x, second.y - z) > 30) for (let i = 0; i < LENGTH; i++) trail[track * LENGTH + i]!.set(x, z, now - i * 0.01, half)
  else if (Math.hypot(second.x - x, second.y - z) > STEP) for (let i = LENGTH - 1; i > 0; i--) trail[track * LENGTH + i]!.copy(trail[track * LENGTH + i - 1]!)
  first.set(x, z, now, half)
  const edge = box[track]!.set(9999, 9999, -9999, -9999)
  for (let i = 0; i < LENGTH; i++) { const { x: a, y: b } = trail[track * LENGTH + i]!; edge.set(Math.min(edge.x, a - 2), Math.min(edge.y, b - 2), Math.max(edge.z, a + 2), Math.max(edge.w, b + 2)) }
}

/** The green skin of the flooded forest. It opens behind every boat, and behind whoever swims, and slowly closes again. */
export function Duckweed() {
  const [sheet, flowers] = useMemo(() => [new PlaneGeometry(276, 268, 46, 44).rotateX(-Math.PI / 2).translate(-32, 0.035, -40), [0, 1].map((k) => merge(lilies(k * 20 + 4)))] as const, [])
  useFrame(() => {
    const now = gameClock.elapsed, { position: { x, y, z }, carrier } = playerView
    if (carrier || y < 0.1) leave(0, x, z, carrier ? 1.5 : 0.7, now)
    for (const [i, vessel] of ROWERS.entries()) { const course = courseOf(FLEET[vessel]!, now); leave(i + 1, course.x, course.z, 1.1, now) }
  })
  return <><mesh geometry={sheet} material={duckweed} receiveShadow />{flowers.map((flower, k) => <Copies key={k} geometry={flower} material={surfaceMaterial} spots={LILIES.filter((_, i) => i % 2 === k)} />)}</>
}
