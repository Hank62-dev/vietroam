import { describe, expect, it } from 'vitest'
import { DEFAULTS, readSettings } from '@/entities/settings/read-settings'
import { canBind, DEFAULT_KEYS, rebind } from '@/shared/lib/bindings'

describe('reading settings', () => {
  it.each([null, undefined, 3, 'x', []])('uses the defaults for %j', (stored) => expect(readSettings(stored)).toEqual(DEFAULTS))

  it('starts out calm when the system asks for it, and lets the player decide otherwise', () => {
    expect(readSettings(null, true).calm).toBe(true)
    expect(readSettings({ calm: false }, true).calm).toBe(false)
  })

  it('returns full settings unchanged', () => {
    const settings = { ...DEFAULTS, quality: 'low' as const, sound: 0, textSize: 1.3, lookSpeed: 2, invertLook: true, keys: { ...DEFAULT_KEYS, act: 'KeyF' } }
    expect(readSettings(structuredClone(settings))).toEqual(settings)
  })

  it('brings the keys of older versions up to date, but not those that were chosen', () => {
    expect(readSettings({ keys: { ...DEFAULT_KEYS, photo: 'KeyP', dive: 'KeyC' } }).keys).toEqual(DEFAULT_KEYS)
    expect(readSettings({ keys: { ...DEFAULT_KEYS, photo: 'KeyP' } }).keys.photo).toBe('KeyP')
  })

  it('replaces what makes no sense', () => {
    expect(readSettings({ quality: 'ultra', sound: 7, music: 'loud', textSize: 9, lookSpeed: 0, keys: { act: 'KeyW' } })).toEqual(DEFAULTS)
  })
})

describe('changing keys', () => {
  it('gives an action a free key', () => expect(rebind({ ...DEFAULT_KEYS }, 'act', 'KeyF')).toEqual({ ...DEFAULT_KEYS, act: 'KeyF' }))

  it('swaps keys that are both in use, so that no action is left without one', () => {
    const keys = rebind({ ...DEFAULT_KEYS }, 'act', 'KeyW')
    expect(keys).toMatchObject({ act: 'KeyW', forward: 'KeyE' })
    expect(new Set(Object.values(keys)).size).toBe(Object.keys(DEFAULT_KEYS).length)
  })

  it('changes nothing when the action gets its own key again', () => expect(rebind({ ...DEFAULT_KEYS }, 'act', 'KeyE')).toEqual(DEFAULT_KEYS))
  it.each(['Escape', 'ArrowUp', 'F5', 'Tab', 'Enter', 'MetaLeft', ''])('leaves %j alone', (code) => expect(canBind(code)).toBe(false))
})
