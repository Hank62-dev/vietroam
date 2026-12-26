import type { BufferGeometry } from 'three'
import { describe, expect, it } from 'vitest'
import { box } from '@/shared/lib/mesh-kit'
import { SCENERY as HA_LONG } from '@/widgets/region-ha-long/lib/scenery'
import { SCENERY as NHA_TRANG } from '@/widgets/region-nha-trang/lib/scenery'
import type { Part } from '@/shared/nature/lib/parts'
import { flickers } from './flicker'

describe('Faces in one plane', () => {
  it('are found where two colours cover each other', () => {
    const wall = box(4, 3, 0.2, '#ffffff'), flush = box(1, 1, 0.2, '#ff0000'), proud = box(1, 1, 0.22, '#ff0000')
    expect(flickers([wall, flush], 0.5)).toHaveLength(1); expect(flickers([wall, proud], 0.5)).toEqual([]); expect(flickers([wall, box(1, 1, 0.2, '#ffffff')], 0.5)).toEqual([])
  })
})

const plans = import.meta.glob<{ PLAN?: { stage: { parts: readonly Part[] } } }>('/src/widgets/journey/*/plan.ts')
const places: [string, () => Promise<readonly Part[]>][] = [
  ['Nha Trang', async () => NHA_TRANG], ['Hạ Long', async () => HA_LONG],
  ...Object.entries(plans).map(([path, load]): [string, () => Promise<readonly Part[]>] => [path.split('/')[4]!, async () => (await load()).PLAN?.stage.parts ?? []]),
]
it.concurrent.each(places)('no wall flickers in %s', async (_, parts) => {
  expect((await parts()).flatMap((part) => flickers([part.build()].flat() as BufferGeometry[], 1.2).map((what) => `${part.id}: ${what}`))).toEqual([])
}, 120_000)
