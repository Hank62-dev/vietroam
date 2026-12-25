import { useFrame } from '@react-three/fiber'
import { useLayoutEffect, useMemo, useRef } from 'react'
import { AdditiveBlending, Color, Matrix4, MeshStandardMaterial, RingGeometry, ShaderMaterial, Vector3, type Group, type InstancedMesh, type Mesh, type Points } from 'three'
import { playerView, type Perch } from '@/entities/player'
import { useSession } from '@/entities/session'
import { endFair, useFair } from '@/features/ride-fair'
import { gameClock } from '@/shared/lib/game-clock'
import { merge } from '@/shared/lib/mesh-kit'
import { WHEEL_AXLE } from '../lib/layout'
import { inPark, WHEEL_AT } from '../lib/park'
import { cabinPaint, CABIN_DROP, WHEEL, wheelCabin, wheelPanes, wheelRim } from '../models/island'
import { bayUniforms } from '@/shared/nature/shaders/common'
import { bulbPoints, createSparkle, sizeSparkle, type Bulb } from '@/shared/nature/shaders/sparkle'
import { surfaceMaterial } from '@/shared/nature/shaders/surface'

/** Seconds for one turn. */
const TURN_SECONDS = 240, TAU = Math.PI * 2, BOTTOM = -Math.PI / 2
const glass = new MeshStandardMaterial({ color: '#9fc4cf', roughness: 0.04, transparent: true, opacity: 0.16, depthWrite: false })
/** On the bench at the back, with the bay and the town in front. */
const PERCH: Perch = { yaw: Math.PI, act: 'look', eye: 1.12, reach: 0 }
const floor = new Vector3(), matrix = new Matrix4(), none = new Matrix4().makeScale(0, 0, 0)

/** Lines of light on spokes and rims, which run through all colours at night. */
const lights = new ShaderMaterial({
  uniforms: bayUniforms, transparent: true, depthWrite: false, blending: AdditiveBlending,
  vertexShader: 'varying vec2 vAt; void main() { vAt = position.xy; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }',
  fragmentShader: /* glsl */ `varying vec2 vAt; uniform float uTime, uNight;
    vec3 rainbow(float t) { return 0.5 + 0.5 * cos(6.2832 * (t + vec3(0.0, 0.33, 0.67))); }
    void main() {
      float r = length(vAt), a = atan(vAt.y, vAt.x), pixel = max(fwidth(r), 0.02), spoke = 6.2832 / 18.0;
      float side = abs(mod(a + spoke * 0.5, spoke) - spoke * 0.5) * r, thin = 0.10 + pixel * 0.6;
      float line = smoothstep(thin, thin * 0.35, side) * step(2.6, r) * step(r, 35.5) + smoothstep(thin * 2.0, thin * 0.6, abs(r - 35.6)) + smoothstep(thin * 1.6, thin * 0.5, abs(r - 32.6)) + 0.8 * smoothstep(thin * 1.6, thin * 0.5, abs(r - 16.2));
      float show = mod(uTime / 9.0, 3.0), wave = show < 1.0 ? r * 0.028 - uTime * 0.16 : show < 2.0 ? a / 6.2832 * 2.0 + uTime * 0.1 : floor(r / 6.0) * 0.21 + uTime * 0.07;
      float run = 0.55 + 0.45 * sin(r * 0.55 - uTime * 2.4);
      gl_FragColor = vec4(rainbow(wave) * min(line, 1.4) * run * 2.6 * clamp(uNight, 0.0, 1.0), 1.0);
    }`,
})
const disc = new RingGeometry(2.4, 36.2, 72, 1)

const COLOURS = ['#ffc14a', '#ff4f6d', '#5fd0ff', '#ffc14a', '#7dff9a', '#ff8ae0'], colourful = createSparkle(0.85), own_ = createSparkle(0)
/** Bulbs on all rims and spokes, on both sides. */
const wheelBulbs = () => bulbPoints([1.98, -1.98].flatMap((z): Bulb[] => {
  const circle = (r: number, count: number, size: number) => Array.from({ length: count }, (_, i): Bulb => ({ at: [Math.cos((i / count) * TAU) * r, Math.sin((i / count) * TAU) * r, z], color: COLOURS[i % COLOURS.length]!, turn: (i / count) * 12, size }))
  return [...circle(36, 180, 1.9), ...circle(32.6, 120, 1.6), ...circle(16.2, 64, 1.5), ...circle(2.6, 16, 1.5), ...Array.from({ length: 18 * 15 }, (_, i): Bulb => { const a = (Math.floor(i / 15) / 18) * TAU, r = 4 + (i % 15) * 1.95; return { at: [Math.cos(a) * r, Math.sin(a) * r, z], color: COLOURS[(i % 15) % COLOURS.length]!, turn: (i % 15) / 6, size: 1.5 } })]
}))
/** And a garland around the roof of each cabin: worked out anew as they move. */
const AROUND = 8, garlands = () => bulbPoints(Array.from({ length: WHEEL.cabins * AROUND }, (_, i): Bulb => ({ at: [0, 0, 0], color: COLOURS[(Math.floor(i / AROUND) + (i % 2) * 3) % COLOURS.length]!, turn: (i % AROUND) / AROUND, size: 0.9 })))

/** The sky wheel turns slowly, its cabins stay upright, and one of them may carry the player. */
export function SkyWheel() {
  const rim = useRef<Group>(null), cabins = useRef<InstancedMesh>(null), panes = useRef<InstancedMesh>(null), glow = useRef<Mesh>(null), mine = useRef(-1)
  const geometry = useMemo(() => ({ rim: merge(wheelRim()), cabin: merge(wheelCabin()), panes: merge(wheelPanes()), bulbs: wheelBulbs(), garlands: garlands() }), []), garland = useRef<Points>(null)
  useLayoutEffect(() => {
    const color = new Color()
    for (let i = 0; i < WHEEL.cabins; i++) cabins.current!.setColorAt(i, color.set(cabinPaint(i)))
    return () => endFair()
  }, [])

  // Before the player, who may be sitting inside.
  useFrame(() => {
    const turn = (gameClock.elapsed / TURN_SECONDS) * TAU, fair = useFair.getState(), aiming = useSession.getState().mode === 'photo'
    rim.current!.rotation.z = turn
    glow.current!.visible = bayUniforms.uNight.value > 0.02
    if (fair.ride !== 'wheel') mine.current = -1
    const strung = garland.current!.geometry.getAttribute('position')
    for (let i = 0; i < WHEEL.cabins; i++) {
      const angle = turn + (i / WHEEL.cabins) * TAU, x = Math.cos(angle) * WHEEL.radius, y = Math.sin(angle) * WHEEL.radius, past = (((angle - BOTTOM) % TAU) + TAU) % TAU
      if (fair.ride === 'wheel' && fair.stage === 'coming' && mine.current < 0 && past < 0.03) {
        mine.current = i
        playerView.carrier = floor
        playerView.perch = PERCH
        useFair.setState({ stage: 'riding' })
      }
      const own = mine.current === i
      if (own) {
        floor.set(WHEEL_AXLE[0] + x, WHEEL_AXLE[1] + y - CABIN_DROP + 0.02, WHEEL_AXLE[2] - 0.7)
        const height = Math.round(y + WHEEL.radius + WHEEL_AXLE[1] - WHEEL_AT.high + 1), seconds = Math.ceil((1 - past / TAU) * TURN_SECONDS)
        if (fair.height !== height || fair.seconds !== seconds) useFair.setState({ height, seconds })
      }
      for (let k = 0; k < AROUND; k++) { const a = (k / AROUND) * TAU; strung.setXYZ(i * AROUND + k, x + Math.sin(a) * 1.29, y - 1.03, Math.cos(a) * 1.29) }
      matrix.makeTranslation(x, y, 0)
      cabins.current!.setMatrixAt(i, own && aiming ? none : matrix)
      panes.current!.setMatrixAt(i, own && aiming ? none : matrix)
    }
    strung.needsUpdate = true
    cabins.current!.instanceMatrix.needsUpdate = panes.current!.instanceMatrix.needsUpdate = true
    if (fair.ride === 'wheel' && fair.stage === 'leaving') endFair({ position: inPark(WHEEL_AT.x - 3, WHEEL_AT.z + 3, 1.25), yaw: Math.PI })
  }, -60)

  return (
    <group position={WHEEL_AXLE}>
      <group ref={rim}>
        <mesh geometry={geometry.rim} material={surfaceMaterial} castShadow />
        <mesh ref={glow} geometry={disc} material={lights} position-z={1.95} />
        <points geometry={geometry.bulbs} material={colourful} onBeforeRender={sizeSparkle} frustumCulled={false} />
      </group>
      <instancedMesh ref={cabins} args={[geometry.cabin, surfaceMaterial, WHEEL.cabins]} castShadow frustumCulled={false} />
      <points ref={garland} geometry={geometry.garlands} material={own_} onBeforeRender={sizeSparkle} frustumCulled={false} />
      <instancedMesh ref={panes} args={[geometry.panes, glass, WHEEL.cabins]} frustumCulled={false} />
    </group>
  )
}
