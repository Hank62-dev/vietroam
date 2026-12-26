import { useMemo } from 'react'
import { mergeGeometries } from 'three/examples/jsm/utils/BufferGeometryUtils.js'
import { Karst as Stones, type Stone } from '@/shared/nature/Karst'
import { createKarstMaterial } from '@/shared/nature/shaders/rock'
import { FAR, NEAR } from '../lib/islands'
import { ROOSTERS } from '../lib/layout'
import { haLongLand, hollow } from '../lib/world-shape'
import { collar } from '../models/cave'

const STONES = NEAR.map(({ hollow: open, ...stone }): Stone => ({ ...stone, hollow: open ? hollow : undefined })), HORIZON = FAR.map(({ id, towers }): Stone => ({ id, towers })), MIDDLE = [0, -90] as const

/** The towers of limestone in the bay, Hòn Trống Mái, and the stones around the mouths of the cave. */
export function Karst({ share }: { share: number }) {
  const bare = useMemo(() => createKarstMaterial(0.35), []), mouths = useMemo(() => mergeGeometries([...collar(0), ...collar(1)])!, [])
  return (
    <>
      <Stones near={STONES} far={HORIZON} share={share} middle={MIDDLE} />
      <mesh geometry={haLongLand.pair} material={bare} castShadow receiveShadow name={`roosters ${ROOSTERS[0]}`} />
      <mesh geometry={mouths} material={bare} castShadow receiveShadow />
    </>
  )
}
