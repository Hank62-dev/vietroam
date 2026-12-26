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
  /** Brighter or darker than the camera would choose, in stops. */
  ev: number
  /** Lines that divide the picture in thirds. */
  grid: boolean
  /** Where it is sharp, from the top left, and how often that was chosen. */
  point: { x: number; y: number; times: number }
  /** The last picture, to be looked at on the screen. */
  last: string | null
  taken: number
  /** Whether the drawing lies over the viewfinder. */
  overlay: boolean
  /** Rises with each press of the shutter button. */
  presses: number
  busy: boolean
  /** The drawing being matched, and what to change to match it. */
  sketchId: string | null
  hint: string
  match: boolean
  /** Only the light is not right yet. */
  early: boolean
  /** Viewfinder within the canvas, in CSS pixels. */
  frame: { x: number; y: number; width: number; height: number } | null
}

const FRESH = { fov: ZOOM.start, roll: 0, blur: 0, filter: 0, ev: 0, grid: false, point: { x: 0.5, y: 0.5, times: 0 }, last: null, taken: 0, overlay: true, presses: 0, busy: false, sketchId: null, hint: '', match: false, early: false }

export const useLens = create<Lens>(() => ({ ...FRESH, frame: null }))
/** Everything but the viewfinder, which belongs to the panel. */
export function resetLens() {
  const { last } = useLens.getState()
  if (last) URL.revokeObjectURL(last)
  useLens.setState(FRESH)
}
/** Puts a new picture on the screen of the camera. */
export const playBack = (picture: Blob) => useLens.setState(({ last, taken }) => {
  if (last) URL.revokeObjectURL(last)
  return { last: URL.createObjectURL(picture), taken: taken + 1 }
})
export const pressShutter = () => useLens.setState(({ presses }) => ({ presses: presses + 1 }))
