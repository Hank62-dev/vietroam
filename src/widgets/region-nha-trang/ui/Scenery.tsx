import { Suspense, useMemo } from 'react'
import { CatmullRomCurve3, TubeGeometry, Vector3 } from 'three'
import { LAYER } from '@/shared/config/scene'
import { withDetail } from '@/shared/lib/detail'
import { strips } from '@/shared/lib/mesh-kit'
import { ROPE, SCENERY } from '../lib/scenery'
import { surfaceMaterial } from '@/shared/nature/shaders/surface'
import { Carousel } from './Carousel'
import { Signs } from '@/shared/nature/Signs'
import { SIGNS } from '../lib/signs'
import { SkyWheel } from './SkyWheel'

/** Long rows of things are cut into lengths of this many metres. */
const STRIP = 110

function Parts({ modern }: { modern: boolean }) {
  const parts = useMemo(() => SCENERY.filter((part) => part.modern === modern).flatMap(({ id, build, buildFar, reach }) =>
    // A thing with a stand-in stays whole, so that both always change places together.
    (buildFar ? [withDetail(id, build(), buildFar(), surfaceMaterial, reach)] : strips(build(), STRIP).map((near, i) => withDetail(`${id} ${i}`, near, null, surfaceMaterial, reach)))), [modern])
  return parts.map((part) => <primitive key={part.name} object={part} />)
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
        <Suspense><Carousel /></Suspense>
        <Signs signs={SIGNS} />
        <mesh geometry={rope}><meshStandardMaterial color="#39434a" /></mesh>
      </group>
    </>
  )
}
