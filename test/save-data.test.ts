import { describe, expect, it } from 'vitest'
import { emptySave, readSave } from '@/entities/progress'

describe('reading a save', () => {
  it('returns a full save unchanged', () => {
    const save = { ...emptySave(), hasJournal: true, completedSketchIds: ['a'], place: { destinationId: 'nha-trang', position: [1, 2, 3] as [number, number, number], yaw: 1 } }
    expect(readSave(structuredClone(save))).toEqual(save)
  })

  it.each([undefined, null, 7, 'x', []])('starts fresh from %j', (stored) => expect(readSave(stored)).toEqual(emptySave()))

  it('takes over a save from version 1', () => {
    const old = { version: 1, hasJournal: true, discoveredLandmarkIds: ['x'], completedSketchIds: ['a'], place: null }
    expect(readSave(old)).toEqual({ ...emptySave(), hasJournal: true, discoveredLandmarkIds: ['x'], completedSketchIds: ['a'] })
  })

  it('keeps what is readable in a damaged save', () => {
    const save = readSave({ hasJournal: true, completedSketchIds: ['a', 5, 'a'], discoveredLandmarkIds: 'oops', place: { destinationId: 'nha-trang', position: [1, null, 3] } })
    expect(save).toEqual({ ...emptySave(), hasJournal: true, completedSketchIds: ['a'] })
  })

  it('keeps the bag and the clothes, also of a save that did not have them yet', () => {
    const worn = { ...emptySave(), bag: { ...emptySave().bag, wood: 2 }, outfit: 'hue' }
    expect(readSave(structuredClone(worn))).toEqual(worn)
    expect(readSave({ ...worn, bag: undefined, outfit: undefined })).toMatchObject({ bag: emptySave().bag, outfit: 'traveller' })
    expect(readSave({ ...worn, bag: 'oops', outfit: 7 })).toMatchObject({ bag: emptySave().bag, outfit: 'traveller' })
  })

  it('draws the places again that version 2 coloured in by mistake', () => {
    const old = { ...emptySave(), version: 2, painted: { 'nha-trang': 'a', 'ha-long': 'b', hue: 'c' }, wonderIds: ['nha-trang', 'ha-long', 'hue'], stampIds: ['ha-long'] }
    expect(readSave(old)).toMatchObject({ version: 3, painted: { 'ha-long': 'b', hue: 'c' }, wonderIds: ['ha-long', 'hue'] })
    expect(readSave({ ...old, version: 3 })).toMatchObject({ painted: old.painted, wonderIds: old.wonderIds })
  })

  it('forgets a place below the sand, where nobody can move', () => {
    const at = (y: number) => readSave({ ...emptySave(), place: { destinationId: 'nha-trang', position: [0, y, 10], yaw: 0 } }).place
    expect(at(0)).toBeNull()
    expect(at(2.5)).not.toBeNull()
  })
})
