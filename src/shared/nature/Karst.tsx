import { useMemo } from 'react'
import type { BufferGeometry } from 'three'
import { mergeGeometries } from 'three/examples/jsm/utils/BufferGeometryUtils.js'
import { withDetail } from '@/shared/lib/detail'
import { noise2 } from '@/shared/lib/noise'
import type { Tree } from './lib/scatter'
import { karst, type Tower } from './models/karst'
import { createKarstMaterial } from './shaders/rock'
import { Woods } from './Woods'

/** A rock out of one or more towers. `hollow` says where caves run through it, with a margin in metres. */
export interface Stone { id: string; towers: Tower[]; /** Near enough to swim to or to stand under. */ solid?: boolean; hollow?: (margin: number) => (x: number, y: number, z: number) => boolean }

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

const SLICES = 8
/** Limestone: near rocks with ledges and trees, and those in the haze as far as one can see, seen from around `middle`. */
export function Karst({ near, far, share, middle = [0, 0] }: { near: readonly Stone[]; far: readonly Stone[]; /** The part of the trees that is drawn. */ share: number; middle?: readonly [x: number, z: number] }) {
  const { stones, horizon, woods, material } = useMemo(() => {
    const material = createKarstMaterial(), woods: Tree[][] = [], [mx, mz] = middle
    const stones = near.map(({ id, towers, hollow }, i) => {
      const fine = karst(towers, 'near', hollow?.(0.4))
      woods.push(onLedges(fine, i * 5))
      return withDetail(`stone ${id}`, fine, karst(towers, 'far', hollow?.(2)), material, 210)
    })
    // Neighbours in one piece
    const slices = Array.from({ length: SLICES }, (_, k) => far.filter(({ towers: [{ x, z } = { x: 0, z: 0 }] }) => Math.floor(((Math.atan2(x - mx, mz - z) / Math.PI + 1) / 2) * (SLICES - 0.001)) === k)).filter((slice) => slice.length > 0)
    return { stones, horizon: slices.map((slice) => mergeGeometries(slice.map(({ towers }) => karst(towers, 'far')))!), woods, material }
  }, [near, far, middle])
  return (
    <>
      {stones.map((stone) => <primitive key={stone.name} object={stone} />)}
      {horizon.map((geometry, i) => <mesh key={i} geometry={geometry} material={material} />)}
      <Woods woods={woods} share={share} />
    </>
  )
}
