import { DataTexture, LinearFilter, RedFormat, Vector4 } from 'three'
import { create } from 'zustand'
import type { Edge } from '@/shared/lib/world'
import { CELLS, createCover, type Cover } from './cover'

/** The state of the world between pencil and colour. Read every frame, so it is never rendered. */
export const world = {
  cover: null as Cover | null,
  /** The cells as the shader reads them, and where they lie: smallest x and z, and one divided by width and depth. */
  texture: new DataTexture(new Uint8Array(CELLS * CELLS), CELLS, CELLS, RedFormat),
  edge: new Vector4(0, 0, 1, 1),
  /** How much of the drawing shows: 0 on the title screen, where everything has its colours, 1 in the game. */
  ink: 0, wanted: 0,
}
world.texture.minFilter = world.texture.magFilter = LinearFilter
world.texture.unpackAlignment = 1

/** Percent of the place that has its colours, for the interface. */
export const usePainted = create<{ percent: number }>(() => ({ percent: 0 }))

export function openCover(edge: Edge, kept: string | undefined) {
  const cover = createCover(edge)
  if (kept) cover.recall(kept)
  world.cover = cover
  world.texture.image = { data: cover.cells, width: CELLS, height: CELLS }
  world.texture.needsUpdate = true
  world.edge.set(edge.x[0], edge.z[0], 1 / (edge.x[1] - edge.x[0]), 1 / (edge.z[1] - edge.z[0]))
  return cover
}
