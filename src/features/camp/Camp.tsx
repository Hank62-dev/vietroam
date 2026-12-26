import { useFrame } from '@react-three/fiber'
import { useMemo, useRef } from 'react'
import { AdditiveBlending, CylinderGeometry, DoubleSide, IcosahedronGeometry, MeshStandardMaterial, Object3D, PlaneGeometry, ShaderMaterial, type BufferGeometry, type Group, type InstancedMesh, type Mesh } from 'three'
import { strokesDone, strokesOf } from '@/entities/character'
import { FIRE_POOL, FIRE_SECONDS, useCamp, type Hammock } from '@/entities/item'
import { coracle as boat, playerView, sway } from '@/entities/player'
import { LAYER } from '@/shared/config/scene'
import { gameClock } from '@/shared/lib/game-clock'
import { ball, blob, loft, merge, piece, rod, turned } from '@/shared/lib/mesh-kit'
import { playEffect } from '@/shared/lib/sound'
import type { Vec3 } from '@/shared/lib/world'
import { swellAt } from '@/shared/nature/lib/swell'
import { coracle } from '@/shared/nature/models/boats'
import { surfaceMaterial } from '@/shared/nature/shaders/surface'

/** Tongues of fire on a plane that always faces the eye. */
const flames = new ShaderMaterial({
  uniforms: { uTime: { value: 0 }, uPower: { value: 1 } },
  transparent: true, depthWrite: false, blending: AdditiveBlending, side: DoubleSide,
  vertexShader: /* glsl */ `varying vec2 vAt;
    void main() {
      vAt = position.xy;
      vec3 middle = (modelMatrix * vec4(0.0, 0.0, 0.0, 1.0)).xyz, look = cameraPosition - middle;
      vec3 right = normalize(vec3(look.z, 0.0, -look.x));
      gl_Position = projectionMatrix * viewMatrix * vec4(middle + right * position.x + vec3(0.0, position.y, 0.0) + normalize(look) * 0.12, 1.0);
    }`,
  fragmentShader: /* glsl */ `varying vec2 vAt; uniform float uTime, uPower;
    float hash(vec2 p) { return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453); }
    float noise(vec2 p) { vec2 i = floor(p), f = fract(p); f = f * f * (3.0 - 2.0 * f); return mix(mix(hash(i), hash(i + vec2(1, 0)), f.x), mix(hash(i + vec2(0, 1)), hash(i + vec2(1, 1)), f.x), f.y); }
    void main() {
      float high = vAt.y / 1.25, sway = (noise(vec2(vAt.y * 3.0 - uTime * 2.6, uTime * 0.4)) - 0.5) * 0.42 * high;
      float tongue = noise(vec2(vAt.x * 6.0 + 7.0, vAt.y * 2.6 - uTime * 3.4)) * 0.6 + noise(vec2(vAt.x * 13.0, vAt.y * 5.5 - uTime * 5.2)) * 0.4;
      float wide = 0.36 * (1.0 - high) * (0.65 + 0.7 * smoothstep(0.0, 0.25, high)), shape = 1.0 - smoothstep(wide * 0.25, wide, abs(vAt.x + sway));
      float fire = smoothstep(0.16 + high * 0.55, 0.62 + high * 0.5, tongue * 0.75 + shape * 0.62) * shape * smoothstep(0.0, 0.05, high) * (1.0 - smoothstep(0.75, 1.0, high));
      vec3 c = mix(vec3(1.0, 0.16, 0.02), vec3(1.0, 0.55, 0.12), smoothstep(0.1, 0.6, fire));
      c = mix(c, vec3(1.0, 0.86, 0.5), smoothstep(0.55, 1.0, fire * (1.25 - high)));
      // Sparks that rise
      vec2 cell = vec2(vAt.x * 9.0, vAt.y * 5.0 - uTime * 2.2), id = floor(cell), on = fract(cell) - 0.5;
      float spark = step(0.94, hash(id)) * smoothstep(0.09, 0.02, length(on * vec2(1.0, 0.55) + (hash(id + 3.0) - 0.5) * 0.4)) * smoothstep(1.0, 0.3, high) * smoothstep(0.45, 0.2, abs(vAt.x));
      gl_FragColor = vec4((c * fire * 5.0 + vec3(1.0, 0.5, 0.12) * spark * 4.0) * uPower, 1.0);
    }`,
})
const flamePlane = new PlaneGeometry(1.1, 1.25, 1, 1).translate(0, 0.625, 0)

const GREY = ['#8c867c', '#75706a', '#a19a8e'], DRIFT = ['#8a6b4c', '#9d8060', '#6f543b']
const hearth = (): BufferGeometry[] => [
  ...Array.from({ length: 9 }, (_, i) => { const a = (i / 9) * Math.PI * 2; return blob(0.1 + (i % 3) * 0.014, GREY[i % 3]!, { at: [Math.cos(a) * 0.46, 0.05, Math.sin(a) * 0.46], scale: [1.2, 0.85, 1], turn: [i, i * 2, 0], surface: 'stone' }) }),
  ball(0.36, '#231d19', { at: [0, 0.0, 0], scale: [1, 0.14, 1] }, 12),
  ...Array.from({ length: 5 }, (_, i) => { const a = (i / 5) * Math.PI * 2 + 0.3; return rod(0.032, 0.045, 0.62, i % 2 ? '#4a3524' : '#2d211a', { at: [Math.cos(a) * 0.15, 0.24, Math.sin(a) * 0.15], turn: [Math.sin(a) * -0.62, 0, Math.cos(a) * 0.62], surface: 'bark' }, 8) }),
]
/** The top of the chopping block, and how tall the piece of wood on it is. */
const BLOCK = 0.4, PIECE = 0.32
const block = (): BufferGeometry[] => [rod(0.21, 0.24, BLOCK, DRIFT[0]!, { at: [0, BLOCK / 2, 0], surface: 'bark' }, 18), rod(0.195, 0.195, 0.012, '#c9a778', { at: [0, BLOCK, 0] }, 18), rod(0.12, 0.12, 0.014, '#b48d5c', { at: [0, BLOCK, 0] }, 18), rod(0.05, 0.062, 0.7, DRIFT[2]!, { at: [0.5, 0.06, 0.2], turn: [0.1, 0.5, Math.PI / 2], surface: 'bark' }, 8), rod(0.045, 0.055, 0.6, DRIFT[1]!, { at: [0.55, 0.05, 0.02], turn: [0, -0.3, Math.PI / 2], surface: 'bark' }, 8)]
/** Half of a piece of wood, flat towards +x, its foot at the origin. */
const half = (): BufferGeometry[] => [new CylinderGeometry(0.082, 0.09, PIECE, 9, 1, false, Math.PI, Math.PI), new PlaneGeometry(0.166, PIECE).rotateY(Math.PI / 2)].map((shape, i) => piece(shape.translate(0, PIECE / 2, 0), i ? '#d8b483' : DRIFT[1]!))
const pit = (): BufferGeometry[] => [turned([[0, 0.012], [0.16, 0.016], [0.24, 0.05], [0.34, 0.085], [0.46, 0.05], [0.62, 0.0]], '#b99f74', { fade: '#d3bd92' }, 22), ball(0.2, '#8d744e', { at: [0, 0.012, 0], scale: [1, 0.05, 1] }, 14), ball(0.24, '#cdb588', { at: [0.1, 0.03, 0.62], scale: [1.3, 0.55, 0.9] }, 12)]

/** Cloth that hangs between two palms on ropes, in the space of its middle, with x towards the right one. */
function hammock({ from, to, middle }: Hammock): BufferGeometry[] {
  const half = Math.hypot(to[0] - from[0], to[2] - from[2]) / 2, long = Math.min(half - 0.5, 1.45), tie = 1.75, parts: BufferGeometry[] = []
  const hang = (u: number) => 0.4 + 0.62 * u * u
  const cloth = Array.from({ length: 21 }, (_, i): Vec3[] => { const u = i / 10 - 1, wide = 0.52 * (1 - 0.82 * u ** 6) * (1 - 0.35 * u * u); return Array.from({ length: 9 }, (_, j): Vec3 => { const v = j / 4 - 1; return [u * long, hang(u) + 0.24 * v * v * (1 - 0.5 * u * u), v * wide] }) })
  parts.push(loft(cloth, '#b5482f', { surface: 'stripes' }), loft(cloth.map((row) => [...row].reverse()), '#c9573a', { surface: 'stripes' }))
  for (const side of [-1, 1]) {
    const trunk = side < 0 ? from : to, end: Vec3 = [side * (half - 0.14), trunk[1] - middle[1] + tie, 0], start: Vec3 = [side * long, hang(1) + 0.1, 0], dx = end[0] - start[0], dy = end[1] - start[1], length = Math.hypot(dx, dy)
    parts.push(rod(0.014, 0.014, length, '#d9c08c', { at: [(start[0] + end[0]) / 2, (start[1] + end[1]) / 2, 0], turn: [0, 0, Math.atan2(dy, dx) - Math.PI / 2] }, 6))
    for (const k of [0, 1, 2]) parts.push(rod(0.2, 0.2, 0.03, '#d9c08c', { at: [side * half, end[1] - 0.04 + k * 0.035, 0] }, 14))
  }
  return parts
}

const chip = new IcosahedronGeometry(0.022, 0), CHIPS = 26, spot = new Object3D(), GRAVITY = 9.8
const SPLINTERS = { chop: new MeshStandardMaterial({ color: '#d9b684', roughness: 0.9 }), dig: new MeshStandardMaterial({ color: '#a98f66', roughness: 1 }) }

/** What flies off when the hoe or the axe hits. */
function Splinters() {
  const mesh = useRef<InstancedMesh>(null), last = useRef({ since: -9, hits: 0, act: 'dig' as 'dig' | 'chop' })
  useFrame(() => {
    const { deed, position, facing } = playerView, now = gameClock.elapsed, was = last.current, chips = mesh.current!
    if (deed?.act === 'dig' || deed?.act === 'chop') {
      const hits = strokesOf(deed.act, 9).at.filter((moment) => moment < deed.spent).length
      if (hits > was.hits) {
        was.since = now
        was.act = deed.act
        chips.material = SPLINTERS[deed.act]
        const far = deed.act === 'dig' ? 1.12 : 1.24
        chips.position.set(position.x - Math.sin(facing) * far, position.y + (deed.act === 'dig' ? 0.03 : 0.6), position.z - Math.cos(facing) * far)
      }
      was.hits = hits
    } else was.hits = 0
    const age = now - was.since
    chips.visible = age < 0.9
    if (!chips.visible) return
    const ground = was.act === 'dig' ? 0 : -0.58
    for (let i = 0; i < CHIPS; i++) {
      const way = i * 2.4 + was.since, wide = 0.35 + (i % 5) * 0.22, up = 1.3 + (i % 7) * 0.32
      spot.position.set(Math.cos(way) * wide * age, Math.max(up * age - (GRAVITY / 2) * age * age, ground), Math.sin(way) * wide * age)
      spot.rotation.set(age * 9 + i, i, age * 7)
      spot.scale.setScalar((0.5 + (i % 4) * 0.35) * Math.min((0.9 - age) * 5, 1))
      spot.updateMatrix()
      chips.setMatrixAt(i, spot.matrix)
    }
    chips.instanceMatrix.needsUpdate = true
  })
  return <instancedMesh ref={mesh} args={[chip, SPLINTERS.dig, CHIPS]} frustumCulled={false} visible={false} />
}

/** Two crossed frames and a piece of canvas, as painters carry it. */
const stool = (): BufferGeometry[] => [
  ...[-0.19, 0.19].flatMap((x) => [-1, 1].map((lean) => rod(0.013, 0.013, 0.56, '#6f543b', { at: [x + lean * 0.012, 0.23, 0], turn: [lean * 0.62, 0, 0] }, 8))),
  ...[-0.16, 0.16].flatMap((z) => [0.012, 0.45].map((y) => rod(0.013, 0.013, 0.42, '#5b4430', { at: [0, y, z], turn: [0, 0, Math.PI / 2] }, 8))),
  loft(Array.from({ length: 9 }, (_, i): Vec3[] => { const v = i / 4 - 1; return [-0.19, 0.19].map((x): Vec3 => [x, 0.468 - 0.02 * (1 - v * v), v * 0.175]) }), '#7b6a45'), loft(Array.from({ length: 9 }, (_, i): Vec3[] => { const v = i / 4 - 1; return [0.19, -0.19].map((x): Vec3 => [x, 0.462 - 0.02 * (1 - v * v), v * 0.175]) }), '#5f5236'),
]
/** Stands there while somebody sits on it, and a moment longer until they are up. */
function Stool() {
  const group = useRef<Group>(null), left = useRef(0), shape = useMemo(() => merge(stool()), [])
  useFrame(() => {
    const { seat } = playerView, on = group.current!
    left.current = seat ? (seat.stool ? 0.8 : 0) : left.current - gameClock.delta
    on.visible = left.current > 0
    if (!seat?.stool) return
    on.position.set(...seat.position)
    on.rotation.y = seat.yaw
  })
  return <group ref={group} visible={false}><mesh geometry={shape} material={surfaceMaterial} castShadow receiveShadow /></group>
}

/** What the player has set up: a fire, a hole in the sand, a hammock, and the basket boat on the water. */
export function Camp() {
  const { fire, hole, log, hammock: net } = useCamp(), flame = useRef<Mesh>(null), float = useRef<Group>(null), dug = useRef<Mesh>(null), halfA = useRef<Mesh>(null), halfB = useRef<Mesh>(null), swing = useRef<Group>(null)
  const shapes = useMemo(() => ({ hearth: merge(hearth()), block: merge(block()), half: merge(half()), pit: merge(pit()), boat: merge(coracle()) }), []), cloth = useMemo(() => net && merge(hammock(net)), [net])
  const crackle = useRef(0)

  useFrame(() => {
    const now = gameClock.elapsed, age = fire ? now - fire.since : 0
    if (fire && age > FIRE_SECONDS) useCamp.setState({ fire: null })
    if (hole && now - hole.since > 90) useCamp.setState({ hole: null })
    const power = fire ? Math.min(age / 2.5, 1) * Math.min((FIRE_SECONDS - age) / 25, 1) : 0
    flames.uniforms.uTime!.value = now
    flames.uniforms.uPower!.value = Math.max(power, 0)
    FIRE_POOL.power = Math.max(power, 0) * (24 + 5 * Math.sin(now * 11) * Math.sin(now * 7.3) + 3 * Math.sin(now * 23))
    if (fire) { FIRE_POOL.at[0] = fire.at[0]; FIRE_POOL.at[1] = fire.at[1] + 0.75; FIRE_POOL.at[2] = fire.at[2] } else FIRE_POOL.at[1] = -60
    if (flame.current) flame.current.scale.setScalar(0.4 + 0.6 * power)
    if (fire && now > crackle.current && Math.hypot(playerView.position.x - fire.at[0], playerView.position.z - fire.at[2]) < 14) {
      crackle.current = now + 0.12 + Math.random() * 0.5
      playEffect('crackle')
    }
    if (hole && dug.current) {
      // Deeper and wider with every stroke.
      const done = Math.min(strokesDone('dig', now - hole.since), 3), whole = Math.floor(done), size_ = done < 1 ? 0.001 : 0.45 + 0.55 * ((whole - 1 + Math.min((done - whole) * 6, 1)) / 3)
      dug.current.scale.set(size_, size_, size_)
    }
    if (log && halfA.current && halfB.current) {
      // Two blows open a crack, the third throws the halves apart.
      const done = strokesDone('chop', now - log.since), crack = done < 1 ? 0 : done < 2 ? 0.05 : 0.1, fall = Math.max((done - 3) * strokesOf('chop', 1).seconds, 0), over = Math.min(fall * fall * 7, Math.PI / 2), away = Math.min(fall * 1.1, 0.42)
      for (const [side, half_] of [[-1, halfA.current], [1, halfB.current]] as const) {
        half_.position.set(side * (0.012 * crack * 10 + away), fall > 0 ? Math.max(BLOCK - (GRAVITY / 2) * Math.max(fall - 0.16, 0) ** 2, 0.09) : BLOCK, 0)
        half_.rotation.set(0, side > 0 ? Math.PI : 0, crack + over)
      }
    }
    if (swing.current) swing.current.rotation.x = sway.angle
    const on = float.current!, { position: { x, y, z }, yaw } = boat
    on.visible = y > -50
    if (!on.visible) return
    const at = (dx: number, dz: number) => swellAt(x + dx, z + dz, now), right = at(0.8, 0), left = at(-0.8, 0), front = at(0, -0.8), back = at(0, 0.8)
    on.position.set(x, (right + left + front + back) / 4 + 0.08, z)
    on.rotation.set(Math.atan2(front - back, 1.6) * 0.7, yaw - Math.PI / 2, Math.atan2(right - left, 1.6) * 0.7, 'YXZ')
  })

  return (
    <group name={LAYER.modern}>
      {fire && (
        <group position={fire.at}>
          <mesh geometry={shapes.hearth} material={surfaceMaterial} castShadow receiveShadow />
          <mesh ref={flame} geometry={flamePlane} material={flames} position-y={0.06} frustumCulled={false} renderOrder={3} />
        </group>
      )}
      {hole && <mesh ref={dug} scale={0.001} geometry={shapes.pit} material={surfaceMaterial} position={hole.at} receiveShadow />}
      {log && (
        <group position={log.at} rotation-y={log.yaw}>
          <mesh geometry={shapes.block} material={surfaceMaterial} castShadow receiveShadow />
          <mesh ref={halfA} geometry={shapes.half} material={surfaceMaterial} castShadow receiveShadow />
          <mesh ref={halfB} geometry={shapes.half} material={surfaceMaterial} castShadow receiveShadow />
        </group>
      )}
      <Splinters />
      <Stool />
      {net && cloth && <group position={net.middle} rotation-y={net.yaw}><group ref={swing} position-y={sway.high}><mesh geometry={cloth} material={surfaceMaterial} position-y={-sway.high} castShadow receiveShadow /></group></group>}
      <group ref={float}><mesh geometry={shapes.boat} material={surfaceMaterial} castShadow receiveShadow /></group>
    </group>
  )
}
