import { useFrame } from '@react-three/fiber'
import { useMemo, useRef } from 'react'
import type { Group } from 'three'
import { mergeGeometries } from 'three/examples/jsm/utils/BufferGeometryUtils.js'
import { merge } from '@/shared/lib/mesh-kit'
import { drip } from '@/shared/nature/models/dripstone'
import { mouthStones, tunnelRock } from '@/shared/nature/models/tunnel'
import { createCavern, createKarstMaterial } from '@/shared/nature/shaders/rock'
import { surfaceMaterial } from '@/shared/nature/shaders/surface'
import { waterWheel } from '../sa-pa/models'
import { Falls } from './Falls'
import { TUNNELS } from './land'
import { PILLARS, WHEELS } from './layout'

/** The cave from the inside, with what has grown up from its floor, and the stones around its mouths. */
function Cave() {
  const inside = useMemo(() => createCavern(), []), outside = useMemo(() => createKarstMaterial(0.5), [])
  const [rock, mouths] = useMemo(() => [mergeGeometries([tunnelRock(TUNNELS[0]!), ...PILLARS.map(({ at, thick, long }, i) => drip(at, thick, long, i * 1.7))])!, mergeGeometries(mouthStones(TUNNELS[0]!))!], [])
  return <><mesh geometry={rock} material={inside} receiveShadow /><mesh geometry={mouths} material={outside} castShadow receiveShadow /></>
}

/** The stream turns them, the older one a little slower. */
function Wheels() {
  const group = useRef<Group>(null), geometry = useMemo(() => merge(waterWheel()), [])
  useFrame((_, delta) => group.current!.children.forEach((wheel, i) => { wheel.rotation.z += Math.min(delta, 0.1) * (0.5 - i * 0.09) }))
  return <group ref={group}>{WHEELS.map((at, i) => <mesh key={i} geometry={geometry} material={surfaceMaterial} position={at} castShadow receiveShadow />)}</group>
}

export const Wonders = () => <><Falls /><Cave /><Wheels /></>
