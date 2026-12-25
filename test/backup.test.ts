import { expect, it } from 'vitest'
import { emptySave, readBackup, writeBackup } from '@/entities/progress'

const save = { ...emptySave(), hasJournal: true, stampIds: ['nha-trang'], hour: 17.5 }

it('reads back what it wrote', () => expect(readBackup(writeBackup(save))).toEqual(save))
it.each(['', 'hello', '3', 'null', '{}', '{"app":"other","save":{}}', '{"app":"vietroam"}'])('refuses %j', (text) => expect(readBackup(text)).toBeNull())
