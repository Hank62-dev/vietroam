import { create } from 'zustand'
import { QUALITY } from '@/shared/config/debug'
import { bindings } from '@/shared/lib/bindings'
import { controls } from '@/shared/lib/controls'
import { setVolumes } from '@/shared/lib/sound'
import { DEFAULTS, readSettings, type Settings } from './read-settings'

const KEY = 'vietroam-settings'

function load(): Settings {
  const calm = matchMedia('(prefers-reduced-motion: reduce)').matches
  try {
    return readSettings(JSON.parse(localStorage.getItem(KEY) ?? 'null'), calm)
  } catch {
    return { ...DEFAULTS, calm }                                    // storage is blocked, or somebody edited it
  }
}

/** Kept in localStorage and not with the journey: they belong to this device, and are needed before the first picture. */
export const useSettings = create<Settings>(load)

/** Settings that are not read through React. */
function apply({ keys, lookSpeed, invertLook, textSize, calm, sound, music }: Settings) {
  setVolumes(sound, music)
  Object.assign(bindings, keys)
  controls.lookSpeed = lookSpeed
  controls.lookUp = invertLook ? -1 : 1
  document.documentElement.style.fontSize = `${textSize * 100}%`
  document.documentElement.toggleAttribute('data-calm', calm)
}
apply(useSettings.getState())
useSettings.subscribe((settings) => {
  apply(settings)
  try {
    localStorage.setItem(KEY, JSON.stringify(settings))
  } catch { /* They still hold until the page is closed. */ }
})

/** Every name in the game is looked up once, so another language starts the page again. The journey is already stored. */
export function changeLanguage(language: Settings['language']) {
  changeSettings({ language })
  location.reload()
}

export const changeSettings = (change: Partial<Settings>) => useSettings.setState(change)

const TOUCH = matchMedia('(pointer: coarse)').matches
/** Changing to the lighter picture in the middle of the game stops it for seconds, so a machine that needed it once starts with it for a week. */
const WEAK = 'vietroam-weak', WEEK = 7 * 86_400_000
function wasWeak() {
  try { return Date.now() - Number(localStorage.getItem(WEAK) ?? 0) < WEEK } catch { return false }
}
const useStruggle = create(() => ({ struggling: wasWeak() }))
/** The machine cannot keep up, even with fewer pixels. */
export function reportStruggle() {
  if (useStruggle.getState().struggling) return
  useStruggle.setState({ struggling: true })
  try { localStorage.setItem(WEAK, String(Date.now())) } catch { /* Then it finds out again next time. */ }
}

/** `low` draws no shadows and fewer trees. */
export function useQuality(): 'high' | 'low' {
  const wanted = useSettings((state) => state.quality), struggling = useStruggle((state) => state.struggling)
  if (QUALITY) return QUALITY
  return wanted === 'auto' ? (TOUCH || struggling ? 'low' : 'high') : wanted
}
