import { useMemo } from 'react'
import type { BufferGeometry } from 'three'
import { mergeGeometries } from 'three/examples/jsm/utils/BufferGeometryUtils.js'
import { withDetail } from '@/shared/lib/detail'
import { noise2 } from '@/shared/lib/noise'
import type { Tree } from '@/shared/nature/lib/scatter'
import { createKarstMaterial } from '@/shared/nature/shaders/rock'
import { Woods } from '@/shared/nature/Woods'
import { FAR, NEAR } from '../lib/islands'
import { ROOSTERS } from '../lib/layout'
import { haLongLand, hollow } from '../lib/world-shape'
import { collar } from '../models/cave'
import { karst } from '../models/karst'

/** Trees that hold on to ledges and tops of a stone. */
function onLedges(stone: BufferGeometry, seed: number): Tree[] {
  const at = stone.getAttribute('position'), up = stone.getAttribute('normal'), trees: Tree[] = []
  for (let i = 0; i < at.count; i++) {
    const y = at.getY(i), flat = up.getY(i), luck = noise2(i * 12.9898 + seed, i * 0.377)
    if (y < 5 || flat < 0.24 || luck > 0.035 + flat * 0.075) continue
    trees.push({ at: [at.getX(i), y - 0.3, at.getZ(i)], size: 1 + noise2(i * 3.1, seed) * 1.5 + flat * 0.7, shade: noise2(i * 7.7, seed + 4) })
  }
  return trees
}

/** The towers of limestone: near ones with ledges and trees, and those in the haze as far as one can see. */
export function Karst({ share }: { share: number }) {
  const { near, far, woods, material } = useMemo(() => {
    const material = createKarstMaterial(), woods: Tree[][] = []
    const near = NEAR.map(({ id, towers, hollow: open }, i) => {
      const fine = karst(towers, 'near', open ? hollow(0.4) : undefined)
      woods.push(onLedges(fine, i * 5))
      return withDetail(`stone ${id}`, fine, karst(towers, 'far', open ? hollow(2) : undefined), material, 210)
    })
    // Neighbours in one piece: eight slices of the horizon
    const slices = Array.from({ length: 8 }, (_, k) => FAR.filter(({ towers }) => { const { x, z } = towers[0]!; return Math.floor(((Math.atan2(x, -z - 90) / Math.PI + 1) / 2) * 7.999) === k })).filter((slice) => slice.length > 0)
    return { near, far: slices.map((slice) => mergeGeometries(slice.map(({ towers }) => karst(towers, 'far')))!), woods, material }
  }, [])
  const bare = useMemo(() => createKarstMaterial(0.35), []), mouths = useMemo(() => mergeGeometries([...collar(0), ...collar(1)])!, [])
  return (
    <>
      {near.map((stone) => <primitive key={stone.name} object={stone} />)}
      {far.map((geometry, i) => <mesh key={i} geometry={geometry} material={material} />)}
      <mesh geometry={haLongLand.pair} material={bare} castShadow receiveShadow name={`roosters ${ROOSTERS[0]}`} />
      <mesh geometry={mouths} material={bare} castShadow receiveShadow />
      <Woods woods={woods} share={share} />
    </>
  )
}
