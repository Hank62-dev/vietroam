import { useFrame } from '@react-three/fiber'
import { useMemo, useRef } from 'react'
import { BufferAttribute, BufferGeometry, Line, LineBasicMaterial, Vector3, type Group, type Mesh } from 'three'
import { rodTip } from '@/entities/character'
import { playerView } from '@/entities/player'
import { useSkill } from '@/entities/task'
import { gameClock } from '@/shared/lib/game-clock'
import { ball, merge, rod } from '@/shared/lib/mesh-kit'
import { swellAt } from '@/shared/nature/lib/swell'
import { bayUniforms } from '@/shared/nature/shaders/common'
import { surfaceMaterial } from '@/shared/nature/shaders/surface'
import { CAST, CAUGHT, stepSkill } from './skill'
import { catchOfTheDay } from './looks'

const POINTS = 18, OUT = 8.5, spot = new Vector3(), float = new Vector3(), mid = new Vector3()

/** The line, the float on the water and, with some patience, the fish. Also drives everything else that takes skill. */
export function Angling() {
  const bobber = useRef<Mesh>(null), fish = useRef<Group>(null), busy = useSkill(({ skill }) => skill?.task.craft === 'fish'), squid = useSkill(({ skill }) => skill?.task.thing === 'squid')
  const prey = useMemo(() => catchOfTheDay(squid), [squid])
  const { line, geometry, cork } = useMemo(() => {
    const geometry = new BufferGeometry().setAttribute('position', new BufferAttribute(new Float32Array(POINTS * 3), 3)), line = new Line(geometry, new LineBasicMaterial({ color: '#e9eef0', transparent: true, opacity: 0.55 }))
    line.frustumCulled = false
    return { geometry, line, cork: merge([ball(0.055, '#d8392b', { at: [0, 0.03, 0], scale: [1, 0.9, 1] }), ball(0.054, '#f4efe2', { at: [0, -0.005, 0], scale: [1, 0.8, 1] }), rod(0.006, 0.006, 0.12, '#2b2f33', { at: [0, 0.12, 0] }, 6)]) }
  }, [])
  useFrame(() => {
    stepSkill()
    const { skill } = useSkill.getState(), body = fish.current, buoy = bobber.current
    if (!skill || skill.task.craft !== 'fish' || !body || !buoy) return
    const { task: { yaw = 0 }, stage, since, gained, strain } = skill, age = gameClock.elapsed - since, { x, z } = playerView.position, tip = rodTip
    const far = OUT * (1 - gained * 0.72), fighting = stage === 'reel' ? Math.sin(age * 2.3) * 1.1 : 0
    spot.set(x - Math.sin(yaw) * far + Math.cos(yaw) * fighting, 0, z - Math.cos(yaw) * far - Math.sin(yaw) * fighting)
    spot.y = swellAt(spot.x, spot.z, bayUniforms.uTime.value) - 0.01
    const flown = stage === 'cast' ? Math.min(Math.max((age - 0.68) / (CAST - 0.68), 0), 1) : 1
    float.copy(tip).lerp(spot, flown)
    if (flown < 1) float.y += Math.sin(flown * Math.PI) * 1.4 - (flown === 0 ? 0.35 : 0)
    // Under with a fish on the hook; now and then it only trembles.
    if (stage === 'bite') float.y -= 0.12 + 0.05 * Math.sin(age * 19)
    else if (stage === 'wait') float.y -= Math.max(Math.sin(gameClock.elapsed * 1.7) * Math.sin(gameClock.elapsed * 4.3), 0) ** 3 * 0.035
    else if (stage === 'reel') float.y -= 0.1
    const landed = stage === 'caught' ? Math.min(age / 0.7, 1) : 0
    if (landed) { spot.copy(tip).setY(tip.y - 0.95); float.lerp(spot, landed); float.y += Math.sin(landed * Math.PI) * 0.6 }
    buoy.visible = stage !== 'caught'
    buoy.position.copy(float)
    buoy.rotation.set(0.2 * Math.sin(age * 2), 0, 0.25 * Math.sin(age * 1.6))
    body.visible = landed > 0 && age < CAUGHT
    body.position.copy(float).y -= 0.19
    body.rotation.set(0.25 * Math.sin(age * 15) * Math.max(1 - age / 2, 0.15), age * 1.3, 0.3 * Math.sin(age * 17) * Math.max(1 - age / 2, 0.1))
    const at = geometry.getAttribute('position') as BufferAttribute, slack = stage === 'reel' ? 0.5 * (1 - strain) : stage === 'caught' ? 0 : 0.9
    mid.copy(tip).lerp(float, 0.5).y -= slack
    for (let i = 0; i < POINTS; i++) { const f = i / (POINTS - 1), a = (1 - f) ** 2, b = 2 * f * (1 - f), c = f * f; at.setXYZ(i, tip.x * a + mid.x * b + float.x * c, tip.y * a + mid.y * b + float.y * c, tip.z * a + mid.z * b + float.z * c) }
    at.needsUpdate = true
  })
  return (
    <group visible={busy ?? false}>
      <primitive object={line} />
      <mesh ref={bobber} geometry={cork} material={surfaceMaterial} castShadow />
      <group ref={fish} visible={false}><mesh geometry={prey} material={surfaceMaterial} castShadow /></group>
    </group>
  )
}
