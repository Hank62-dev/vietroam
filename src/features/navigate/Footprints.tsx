import { useFrame } from '@react-three/fiber'
import { useEffect, useMemo } from 'react'
import { AddEquation, CustomBlending, InstancedBufferAttribute, InstancedMesh, Matrix4, OneMinusSrcAlphaFactor, PlaneGeometry, Quaternion, ShaderMaterial, SrcAlphaFactor, Vector3, ZeroFactor, Euler } from 'three'
import type { CharacterWorld } from '@/entities/physics'
import { playerView } from '@/entities/player'
import { useSession } from '@/entities/session'
import { LAYER } from '@/shared/config/scene'
import { controls } from '@/shared/lib/controls'
import { lengthOf, nextTurn, pointAhead, progressOn, type Leg } from '@/shared/lib/route'
import type { Vec3 } from '@/shared/lib/world'
import { planWay, useWay } from './model'
import type { Place } from './terrain'

/** Prints that are visible at once, metres between two, and how far they stand from the middle of the way. */
const COUNT = 34, STRIDE = 0.82, ASIDE = 0.17
/** Somebody this far from the way has gone another one. */
const STRAYED = 11, PAUSE = 2500

const time = { value: 0 }
/** The sole of a sandal cut from an old tyre, as grandfather wore them. */
const createPrint = () => new ShaderMaterial({
  uniforms: { uTime: time }, transparent: true, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -4, polygonOffsetUnits: -4,
  // The hole in the alpha tells the pencil drawing to leave these pixels alone.
  blending: CustomBlending, blendEquation: AddEquation, blendSrc: SrcAlphaFactor, blendDst: OneMinusSrcAlphaFactor, blendSrcAlpha: ZeroFactor, blendDstAlpha: OneMinusSrcAlphaFactor,
  vertexShader: /* glsl */ `
    attribute float along; varying vec2 vAt; varying float vAlong;
    void main() { vAt = position.xy; vAlong = along; gl_Position = projectionMatrix * modelViewMatrix * instanceMatrix * vec4(position, 1.0); }`,
  fragmentShader: /* glsl */ `
    uniform float uTime; varying vec2 vAt; varying float vAlong;
    float oval(vec2 p, vec2 r) { return (length(p / r) - 1.0) * min(r.x, r.y); }
    void main() {
      vec2 p = vAt;                                                // -0.5 to 0.5 across, -1 to 1 along
      float waist = smoothstep(-0.7, 0.1, p.y);
      float sole = min(oval(p - vec2(0.0, 0.36), vec2(0.34, 0.56)), oval(p + vec2(-0.03, 0.58), vec2(0.25, 0.34)));
      sole = min(sole, max(abs(p.x - 0.01) - mix(0.2, 0.25, waist), abs(p.y + 0.15) - 0.45));
      float inside = smoothstep(0.02, -0.03, sole), rim = smoothstep(0.12, 0.05, sole);
      float tread = smoothstep(0.1, 0.28, abs(fract(p.y * 4.6 + abs(p.x) * 1.5) - 0.5));
      // A light runs along the way, in the direction one should go.
      float pulse = pow(max(0.0, 1.0 - abs(fract(vAlong * 0.055 - uTime * 0.42) - 0.5) * 3.2), 1.5);
      vec3 red = mix(vec3(0.62, 0.035, 0.02), vec3(1.3, 0.42, 0.06), pulse), color = mix(vec3(1.0, 0.92, 0.72), red, inside * mix(0.62, 1.0, tread));
      float fade = smoothstep(1.1, 2.4, vAlong) * smoothstep(27.0, 16.0, vAlong);
      gl_FragColor = vec4(color, max(inside, rim * 0.85) * fade * (0.82 + 0.18 * pulse));
    }`,
})

const turn = new Quaternion(), euler = new Euler(), size = new Vector3(), at = new Vector3(), matrix = new Matrix4()

/** Looks for the way whenever there is a new goal or the player has strayed, says what comes next, and lays footprints on the ground. */
function createTrail(place: Place, world: CharacterWorld) {
  const plane = new PlaneGeometry(1, 2), prints = new InstancedMesh(plane, createPrint(), COUNT)
  plane.setAttribute('along', new InstancedBufferAttribute(new Float32Array(COUNT), 1))
  prints.count = 0
  prints.frustumCulled = false
  prints.renderOrder = 1
  let since = 0, planned = -Infinity, search: AbortController | null = null

  const plan = () => {
    const { goal } = useWay.getState()
    if (!goal) return
    planned = performance.now()
    search?.abort()
    const job = (search = new AbortController()), feet = playerView.position.toArray() as Vec3
    void planWay(place, world, feet, goal, job.signal).then((legs) => { if (legs !== undefined && useWay.getState().goal === goal) useWay.setState({ legs: legs ?? [] }) })
  }

  const lay = (points: readonly Vec3[], where: ReturnType<typeof progressOn>) => {
    const large = playerView.riding ? 1.9 : 1, step = STRIDE * large, along = prints.geometry.getAttribute('along'), first = Math.floor(where.left / step)
    let count = 0
    for (let n = first; n >= 0 && count < COUNT; n--) {
      // Counted from the end, so that they lie still while one walks along them.
      const ahead = where.left - n * step, spot = pointAhead(points, where, ahead)
      if (!spot) continue
      const { at: [x, y, z], yaw } = spot, side = (n % 2 ? 1 : -1) * ASIDE * large, px = x + Math.cos(yaw) * side, pz = z - Math.sin(yaw) * side
      const floor = world.floor(px, y + 1, pz, 2.4)
      if (floor === null) continue
      const top = floor + world.lift([px, floor, pz]), front = world.floor(px - Math.sin(yaw) * 0.3, floor + 0.6, pz - Math.cos(yaw) * 0.3, 1.4) ?? floor
      turn.setFromEuler(euler.set(-Math.PI / 2 + Math.atan2(front - floor, 0.3), yaw, 0, 'YXZ'))
      prints.setMatrixAt(count, matrix.compose(at.set(px, Math.max(top, 0) + 0.035, pz), turn, size.set(0.27 * large * (n % 2 ? -1 : 1), 0.27 * large, 1)))
      along.setX(count++, ahead / large)
    }
    prints.count = count
    prints.instanceMatrix.needsUpdate = along.needsUpdate = true
  }

  const look = () => {
    const { goal, legs, leg: before } = useWay.getState(), { x, y, z } = playerView.position, now = performance.now()
    if (!goal || !playerView.safe) return
    const near = Math.hypot(goal.position[0] - x, goal.position[2] - z), arrived = near <= Math.max(goal.radius, 1.5) + 0.6 && Math.abs(goal.position[1] - y) < 2.6
    if (arrived !== useWay.getState().arrived) useWay.setState({ arrived })
    // On board somebody else knows the way.
    if (playerView.carrier) return void (prints.count = 0)
    if (planned === -Infinity) return plan()
    if (!legs) return
    const found = legs.map(({ points }) => progressOn(points, x, z)), best = found.reduce((least, one, i) => (one.strayed < found[least]!.strayed - 1 ? i : least), Math.min(before, Math.max(legs.length - 1, 0)))
    const where = found[best]
    if ((!where || where.strayed > STRAYED) && !arrived && now - planned > (where ? PAUSE : PAUSE * 6) && playerView.grounded) plan()
    if (!where) return
    const { points } = legs[best]!, { turn: next, metres: ahead } = nextTurn(points, where, playerView.riding ? playerView.facing : controls.yaw)
    const metres = Math.round(where.left + legs.slice(best + 1).reduce((sum: number, leg: Leg) => sum + lengthOf(leg.points), 0)), shown = Math.round(ahead / 5) * 5, state = useWay.getState()
    if (state.leg !== best || state.metres !== metres || state.turn !== next || state.ahead !== shown) useWay.setState({ leg: best, metres, turn: next, ahead: shown })
    if (arrived || where.strayed > STRAYED) prints.count = 0
    else lay(points, where)
  }

  return {
    prints,
    /** Somebody wants to go somewhere else. */
    forget() { search?.abort(); planned = -Infinity; prints.count = 0 },
    update(delta: number, on: boolean, shown: boolean) {
      time.value += delta
      since += delta
      prints.visible = shown
      if (since < 0.15 || !on) return
      since = 0
      look()
    },
    dispose() { search?.abort(); plane.dispose(); prints.material.dispose(); prints.dispose() },
  }
}

/** Leads the player to where they want to go. */
export function Footprints({ place, world }: { place: Place; world: CharacterWorld }) {
  const goal = useWay((state) => state.goal), muted = useWay((state) => state.muted), walking = useSession(({ mode }) => mode === 'walk'), trail = useMemo(() => createTrail(place, world), [place, world])
  useEffect(() => () => trail.dispose(), [trail])
  useEffect(() => trail.forget(), [trail, goal])
  useFrame((_, delta) => trail.update(delta, walking, walking && !muted && goal !== null))
  return <group name={LAYER.guides}><primitive object={trail.prints} /></group>
}
