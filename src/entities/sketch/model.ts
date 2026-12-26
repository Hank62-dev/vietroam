import { create } from 'zustand'
import type { Hours } from '@/shared/lib/hours'
import type { Vec3 } from '@/shared/lib/world'
import type { View } from './judge'

export interface Sketch {
  id: string
  destinationId: string
  title: string
  /** Where to look for it, in words. */
  place: string
  /** What grandfather wrote under the drawing. */
  note: string
  /** What he wrote on the back. Readable once the page is coloured. */
  back: string
  /** Where he sat: the player's feet. */
  stand: Vec3
  shot: Omit<View, 'roll'>
  /** When the light is right. */
  hours: Hours
  /** The hour it is drawn at. */
  drawnAt: number
  /** He never finished it: the page is blank to the left of here, as a share of its width. */
  blank?: number
}

export interface SketchArt { pencil: string; colour: string }

/** Picture addresses by sketch id. They are drawn from the scene itself when the game starts. */
export const useSketchArt = create<Record<string, SketchArt>>(() => ({}))

/** The closest sketch the player could be trying to match, if any. */
export function nearestSketch(sketches: readonly Sketch[], done: readonly string[], [x, , z]: Readonly<Vec3>, within: number): Sketch | null {
  let best: Sketch | null = null, lowest = within
  for (const sketch of sketches) {
    const away = Math.hypot(sketch.stand[0] - x, sketch.stand[2] - z)
    if (away < lowest && !done.includes(sketch.id)) { lowest = away; best = sketch }
  }
  return best
}
