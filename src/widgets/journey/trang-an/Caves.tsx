import { useMemo } from 'react'
import { mergeGeometries } from 'three/examples/jsm/utils/BufferGeometryUtils.js'
import { mouthStones, tunnelRock } from '@/shared/nature/models/tunnel'
import { createCavern, createKarstMaterial } from '@/shared/nature/shaders/rock'
import { TUNNELS } from './land'

/** The two caves of the river from the inside, and the stones around their mouths. */
export function Caves() {
  const inside = useMemo(() => createCavern(), []), outside = useMemo(() => createKarstMaterial(0.5), [])
  const rocks = useMemo(() => TUNNELS.map((tunnel) => ({ rock: tunnelRock(tunnel), mouths: mergeGeometries(mouthStones(tunnel))! })), [])
  return rocks.map(({ rock, mouths }, i) => <group key={i}><mesh geometry={rock} material={inside} receiveShadow /><mesh geometry={mouths} material={outside} castShadow receiveShadow /></group>)
}
