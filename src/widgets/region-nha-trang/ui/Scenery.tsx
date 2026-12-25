import { Suspense, useMemo } from 'react'
import { CatmullRomCurve3, TubeGeometry, Vector3 } from 'three'
import { LAYER } from '@/shared/config/scene'
import { ROPE, SCENERY } from '../lib/scenery'
import { Carousel } from './Carousel'
import { Parts } from '@/shared/nature/Parts'
import { Signs } from '@/shared/nature/Signs'
import { SIGNS } from '../lib/signs'
import { SkyWheel } from './SkyWheel'

/** Everything built by people. Things from after the 1980s are in their own group, which the drawings leave out. */
export function Scenery() {
  const rope = useMemo(() => new TubeGeometry(new CatmullRomCurve3(ROPE.map((at) => new Vector3(...at)), true), 420, 0.07, 4, true), [])
  return (
    <>
      <Parts of={SCENERY} />
      <group name={LAYER.modern}>
        <Parts of={SCENERY} modern />
        <SkyWheel />
        <Suspense><Carousel /></Suspense>
        <Signs signs={SIGNS} />
        <mesh geometry={rope}><meshStandardMaterial color="#39434a" /></mesh>
      </group>
    </>
  )
}
