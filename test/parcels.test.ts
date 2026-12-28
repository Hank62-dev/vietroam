import { describe, expect, it } from 'vitest'
import { carried, LETTER, linesFound, parcelFor, parcelFrom, PARCELS, REPLIES } from '@/entities/parcel'
import { emptySave, readSave } from '@/entities/progress/save-data'
import { DESTINATIONS } from '@/shared/config/destinations'

const places = DESTINATIONS.filter(({ open }) => open).map(({ id }) => id).sort()

describe('The parcels between the places', () => {
  it('are given once and expected once in every open place', () => {
    expect(PARCELS.map(({ from }) => from).sort()).toEqual(places)
    expect(PARCELS.map(({ to }) => to).sort()).toEqual(places)
  })
  it('make one ring, so that every parcel leads on to a new place', () => {
    const seen: string[] = []
    for (let at = 'nha-trang'; !seen.includes(at); at = parcelFrom(at)!.to) seen.push(at)
    expect(seen).toHaveLength(places.length)
  })
  it('go into the bag with the stamp, and out of it on arrival', () => {
    expect(carried(emptySave())).toEqual([])
    const save = { ...emptySave(), stampIds: ['pleiku'] }
    expect(carried(save).map(({ to }) => to)).toEqual(['hoi-an'])
    expect(parcelFor('hoi-an', save)?.from).toBe('pleiku')
    expect(parcelFor('hue', save)).toBeUndefined()
    expect(parcelFor('hoi-an', { ...save, deliveredIds: ['pleiku'] })).toBeUndefined()
  })
  it('bring one line of the letter each, in whatever order they arrive', () => {
    expect(LETTER).toHaveLength(PARCELS.length)
    const order = [...places].reverse()
    order.forEach((_, i) => expect(linesFound({ deliveredIds: order.slice(0, i + 1) })).toBe(i + 1))
    expect(linesFound({ deliveredIds: ['atlantis', 'hue', 'hue'] })).toBe(1)
  })
  it('end with a question that can be answered with A to D', () => { expect(LETTER.at(-1)!.endsWith('?')).toBe(true); expect(REPLIES).toHaveLength(4) })
})

describe('A save with parcels', () => {
  it('is kept, and an older one simply has none on the way', () => {
    const save = { ...emptySave(), stampIds: ['hue'], deliveredIds: ['hue'], replyId: 2 }
    expect(readSave(structuredClone(save))).toEqual(save)
    expect(readSave({ ...save, deliveredIds: undefined, replyId: undefined })).toMatchObject({ deliveredIds: [], replyId: null })
    expect(readSave({ ...save, replyId: 'oops' }).replyId).toBeNull()
  })
})
