import { expect, it } from 'vitest'
import { emptySave } from '@/entities/progress'
import { questStep } from '@/entities/quest'

it('follows the story from the journal to the golden stamp', () => {
  const quest = { destinationId: 'here', guideId: 'guide', sketchIds: ['a', 'b'] }, save = emptySave()
  expect(questStep(quest, save)).toBe('find-journal')
  save.hasJournal = true
  expect(questStep(quest, save)).toBe('meet-guide')
  save.completedSketchIds = ['a']                                  // nothing stops an eager photographer
  expect(questStep(quest, save)).toBe('meet-guide')
  save.metNpcIds = ['guide']
  expect(questStep(quest, save)).toBe('sketches')
  save.completedSketchIds = ['b', 'a']
  expect(questStep(quest, save)).toBe('return')
  save.stampIds = ['here']
  expect(questStep(quest, save)).toBe('done')
})
