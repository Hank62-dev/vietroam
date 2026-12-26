import type { Language } from '@/shared/i18n'
import { ACTIONS, canBind, DEFAULT_KEYS, type Bindings } from '@/shared/lib/bindings'

export interface Settings {
  language: Language
  quality: 'auto' | 'high' | 'low'
  /** Loudness from 0 to 1. */
  sound: number
  music: number
  textSize: number
  /** Less movement on the screen. */
  calm: boolean
  /** What has not been explored yet is still a pencil drawing. */
  living: boolean
  lookSpeed: number
  invertLook: boolean
  keys: Bindings
}

export const TEXT_SIZES = [1, 1.15, 1.3] as const
export const LOOK_SPEED = { min: 0.4, max: 2.5 }
export const DEFAULTS: Settings = { language: 'vi', quality: 'auto', sound: 0.8, music: 0.5, textSize: 1, calm: false, living: true, lookSpeed: 1, invertLook: false, keys: { ...DEFAULT_KEYS } }

const within = (value: unknown, min: number, max: number, otherwise: number) => (typeof value === 'number' && value >= min && value <= max ? value : otherwise)

/** Settings from storage, where anything can be missing or wrong. */
export function readSettings(stored: unknown, calm = false): Settings {
  const found = (typeof stored === 'object' && stored !== null ? stored : {}) as Record<string, unknown>
  const stored_ = { ...(typeof found.keys === 'object' ? found.keys : {}) } as Partial<Bindings>
  // Photos used to be on P and diving on C. Whoever never chose otherwise gets the keys of today.
  if (stored_.photo === 'KeyP' && stored_.dive === 'KeyC') { delete stored_.photo; delete stored_.dive }
  const keys = { ...DEFAULT_KEYS, ...stored_ } as Bindings, codes = ACTIONS.map((action) => keys[action])
  const usable = codes.every((code) => typeof code === 'string' && canBind(code)) && new Set(codes).size === codes.length
  return {
    language: found.language === 'en' ? 'en' : 'vi',
    quality: found.quality === 'high' || found.quality === 'low' ? found.quality : 'auto',
    sound: within(found.sound, 0, 1, DEFAULTS.sound), music: within(found.music, 0, 1, DEFAULTS.music),
    textSize: TEXT_SIZES.find((size) => size === found.textSize) ?? 1,
    calm: typeof found.calm === 'boolean' ? found.calm : calm, living: found.living !== false,
    lookSpeed: within(found.lookSpeed, LOOK_SPEED.min, LOOK_SPEED.max, 1), invertLook: found.invertLook === true,
    keys: usable ? (Object.fromEntries(ACTIONS.map((action) => [action, keys[action]])) as Bindings) : { ...DEFAULT_KEYS },
  }
}
