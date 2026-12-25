import { create } from 'zustand'
import { t } from '@/shared/i18n'

export const FILTERS = [
  { id: 0, name: t('Tự nhiên') },
  { id: 1, name: t('Nắng ấm') },
  { id: 2, name: t('Sương sớm') },
  { id: 3, name: t('Phim cũ') },
  { id: 4, name: t('Đen trắng') },
] as const

export const ZOOM = { min: 20, max: 90, start: 55 }

/** What came out of pressing the shutter. */
export interface Shot { image: Blob; thumbnail: Blob; landmarkIds: string[]; sketchId: string | null }

interface Lens {
  fov: number
  /** Degrees. */
  roll: number
  /** 0 to 1. */
  blur: number
  filter: number
  /** Whether the drawing lies over the viewfinder. */
  overlay: boolean
  /** Rises with each press of the shutter button. */
  presses: number
  busy: boolean
  /** The drawing being matched, and what to change to match it. */
  sketchId: string | null
  hint: string
  match: boolean
  /** Viewfinder within the canvas, in CSS pixels. */
  frame: { x: number; y: number; width: number; height: number } | null
}

const FRESH = { fov: ZOOM.start, roll: 0, blur: 0, filter: 0, overlay: true, presses: 0, busy: false, sketchId: null, hint: '', match: false }

export const useLens = create<Lens>(() => ({ ...FRESH, frame: null }))
/** Everything but the viewfinder, which belongs to the panel. */
export const resetLens = () => useLens.setState(FRESH)
export const pressShutter = () => useLens.setState(({ presses }) => ({ presses: presses + 1 }))
