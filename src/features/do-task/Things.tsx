import { useFrame } from '@react-three/fiber'
import { useMemo, useRef } from 'react'
import { AdditiveBlending, DoubleSide, ShaderMaterial, type Group, type Mesh } from 'three'
import { playerView } from '@/entities/player'
import { isStepDone, openSteps, taskState, type Task, type Thing } from '@/entities/task'
import type { SaveData } from '@/shared/config/save'
import { LAYER } from '@/shared/config/scene'
import { gameClock } from '@/shared/lib/game-clock'
import { merge } from '@/shared/lib/mesh-kit'
import type { Vec3 } from '@/shared/lib/world'
import { Copies } from '@/shared/nature/Copies'
import { foliageMaterial } from '@/shared/nature/shaders/foliage'
import { surfaceMaterial } from '@/shared/nature/shaders/surface'
import { Goat } from './Goat'
import { LEAFY, LOOSE, pile, THINGS } from './looks'

/** What stays for good once it is done: one comes back and sees one's own rice standing there. */
const LASTING = new Set<Thing>(['rice', 'sapling', 'flowers', 'lantern', 'cloth', 'coffee', 'hats', 'stones', 'gongs', 'gourds', 'fruit', 'steamer', 'net', 'vat', 'tea', 'potatoes', 'tubes', 'forge', 'rope', 'bulbs', 'sesbania', 'traps', 'syrup'])
/** What can be seen before anybody has asked for help, and makes one wonder. */
const EARLY = new Set<Thing>(['flowers', 'litter', 'sapling', 'coffee', 'hats', 'stones', 'gongs', 'driftwood', 'fruit', 'steamer', 'net', 'vat', 'cones', 'tea', 'potatoes', 'chestnuts', 'tubes', 'forge', 'rope', 'bulbs', 'boards', 'sesbania', 'traps', 'syrup'])

const time = { value: 0 }
/** A circle as if drawn with a pencil, round and round. */
const mark = new ShaderMaterial({
  uniforms: { uTime: time }, transparent: true, depthWrite: false, side: DoubleSide, blending: AdditiveBlending, polygonOffset: true, polygonOffsetFactor: -2,
  vertexShader: 'varying vec2 vAt; void main() { vAt = uv * 2.0 - 1.0; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }',
  fragmentShader: /* glsl */ `varying vec2 vAt; uniform float uTime;
    void main() {
      float far = length(vAt), turn = atan(vAt.y, vAt.x) / 6.2832 + 0.5, line = 0.0;
      for (int i = 0; i < 3; i++) { float k = float(i), r = 0.74 + 0.05 * k + 0.03 * sin(turn * 12.566 + k * 2.1 + uTime * 0.6); line += smoothstep(0.03, 0.008, abs(far - r)) * (0.55 + 0.45 * sin(turn * 6.2832 - uTime * 2.6 + k)); }
      gl_FragColor = vec4(vec3(1.0, 0.8, 0.42) * line * 0.9, 1.0);
    }`,
})

/** Comes up out of the ground, or down onto its hook, when the hands have just been at it. */
function Piece({ task, step, done }: { task: Task; step: number; done: boolean }) {
  const group = useRef<Group>(null), loose = useRef<Mesh>(null), born = useRef(-1)
  const geometry = useMemo(() => {
    if (task.craft === 'bring' && step === 0) return done ? null : merge(pile())
    const parts = task.thing === 'goat' ? null : THINGS[task.thing](done, step + task.id.length)
    return parts && merge(parts)
  }, [task, step, done])
  const lying = useMemo(() => { const parts = !done && LOOSE[task.thing]; return parts ? merge(parts()) : null }, [task, done])
  useFrame(() => {
    const { deed } = playerView, [x, , z] = task.at[step]!
    if (loose.current) loose.current.visible = !(deed?.holding && deed.at?.x === x && deed.at.z === z)
    if (born.current < 0) born.current = gameClock.elapsed < 3 ? -10 : gameClock.elapsed
    const age = Math.min((gameClock.elapsed - born.current) / 0.7, 1)
    group.current?.scale.setScalar(done && age < 1 ? 0.35 + 0.65 * (1 + 0.12 * Math.sin(age * Math.PI)) * (1 - (1 - age) ** 3) : 1)
  })
  const leafy = useMemo(() => { const grown = LEAFY[task.thing]?.(done, step + 3); return grown ? { plant: grown.plant, spots: [{ at: [0, 0, 0] as Vec3, turn: step * 2.1, scale: grown.scale }] } : null }, [task, step, done])
  if (!geometry && !leafy) return null
  return <group ref={group} position={task.at[step]} rotation={[0, task.yaw ?? 0, 0]}>
      {geometry && <mesh geometry={geometry} material={surfaceMaterial} castShadow receiveShadow />}
      {leafy?.plant.wood && <Copies geometry={leafy.plant.wood} material={surfaceMaterial} spots={leafy.spots} />}
      {leafy && <Copies geometry={leafy.plant.leaves} material={foliageMaterial} spots={leafy.spots} />}
      {lying && <mesh ref={loose} geometry={lying} material={surfaceMaterial} castShadow />}</group>
}

function Work({ task, save }: { task: Task; save: SaveData }) {
  const state = taskState(task, save), open = openSteps(task, save), asked = state === 'active' || state === 'ready'
  if (task.craft === 'lead') return asked ? <Goat task={task} found={isStepDone(task, 0, save)} home={state === 'ready'} /> : null
  return (
    <>
      {task.at.map((_, step) => {
        const done = isStepDone(task, step, save)
        return (asked || (done && state === 'done' ? LASTING.has(task.thing) : EARLY.has(task.thing))) && <Piece key={`${step} ${done}`} task={task} step={step} done={done} />
      })}
      {open.map((step) => { const [x, y, z] = task.at[step]!; return <mesh key={step} position={[x, y + 0.05, z]} rotation={[-Math.PI / 2, 0, 0]} material={mark} renderOrder={2} scale={task.craft === 'fish' ? 0.8 : 1}><planeGeometry args={[2, 2]} /></mesh> })}
    </>
  )
}

/** Everything that people here need a hand with. */
export function Things({ tasks, save }: { tasks: readonly Task[]; save: SaveData }) {
  useFrame((_, delta) => { time.value += delta })
  return <group name={LAYER.guides}>{tasks.map((task) => <Work key={task.id} task={task} save={save} />)}</group>
}
