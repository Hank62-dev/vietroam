import { useFrame } from '@react-three/fiber'
import { useLayoutEffect, useMemo, useRef } from 'react'
import { CatmullRomCurve3, Color, Matrix4, TubeGeometry, Vector3, type Group, type InstancedMesh } from 'three'
import { LAYER } from '@/shared/config/scene'
import { withDetail } from '@/shared/lib/detail'
import { gameClock } from '@/shared/lib/game-clock'
import { merge, strips } from '@/shared/lib/mesh-kit'
import { WHEEL_AXLE } from '../lib/layout'
import { ROPE, SCENERY } from '../lib/scenery'
import { cabinPaint, WHEEL, wheelCabin, wheelRim } from '../models/island'
import { surfaceMaterial } from '../shaders/surface'
import { Signs } from './Signs'

/** Seconds for one turn of the sky wheel. */
const TURN_SECONDS = 420
/** Long rows of things are cut into lengths of this many metres. */
const STRIP = 110

function Parts({ modern }: { modern: boolean }) {
  const parts = useMemo(() => SCENERY.filter((part) => part.modern === modern).flatMap(({ id, build, buildFar, reach }) =>
    strips(build(), STRIP).map((near, i) => withDetail(`${id} ${i}`, near, buildFar ? strips(buildFar(), STRIP)[i] ?? null : null, surfaceMaterial, reach))), [modern])
  return parts.map((part) => <primitive key={part.name} object={part} />)
}

/** The sky wheel turns slowly, and its cabins stay upright. */
function SkyWheel() {
  const rim = useRef<Group>(null), cabins = useRef<InstancedMesh>(null)
  const geometry = useMemo(() => ({ rim: merge(wheelRim()), cabin: merge(wheelCabin()) }), [])
  useLayoutEffect(() => {
    const color = new Color()
    for (let i = 0; i < WHEEL.cabins; i++) cabins.current!.setColorAt(i, color.set(cabinPaint(i)))
  }, [])
  const matrix = useMemo(() => new Matrix4(), [])
  useFrame(() => {
    const turn = (gameClock.elapsed / TURN_SECONDS) * Math.PI * 2
    rim.current!.rotation.z = turn
    for (let i = 0; i < WHEEL.cabins; i++) {
      const angle = turn + (i / WHEEL.cabins) * Math.PI * 2
      cabins.current!.setMatrixAt(i, matrix.makeTranslation(Math.cos(angle) * WHEEL.radius, Math.sin(angle) * WHEEL.radius, 0))
    }
    cabins.current!.instanceMatrix.needsUpdate = true
  })
  return (
    <group position={WHEEL_AXLE}>
      <group ref={rim}><mesh geometry={geometry.rim} material={surfaceMaterial} castShadow /></group>
      <instancedMesh ref={cabins} args={[geometry.cabin, surfaceMaterial, WHEEL.cabins]} castShadow frustumCulled={false} />
    </group>
  )
}

/** Everything built by people. Things from after the 1980s are in their own group, which the drawings leave out. */
export function Scenery() {
  const rope = useMemo(() => new TubeGeometry(new CatmullRomCurve3(ROPE.map((at) => new Vector3(...at)), true), 420, 0.07, 4, true), [])
  return (
    <>
      <Parts modern={false} />
      <group name={LAYER.modern}>
        <Parts modern />
        <SkyWheel />
        <Signs />
        <mesh geometry={rope}><meshStandardMaterial color="#39434a" /></mesh>
      </group>
    </>
  )
}
