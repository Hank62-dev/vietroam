import { playerView } from '@/entities/player'
import { useSkill, type Skill, type Task } from '@/entities/task'
import { gameClock } from '@/shared/lib/game-clock'
import { clamp } from '@/shared/lib/math'
import { playEffect, type Effect } from '@/shared/lib/sound'

/** Seconds the float is under before the fish lets go, and what a whole line takes to come in. */
const BITE = 1.35, REEL = 4.6
/** Seconds from the swing to the splash, and in which the catch is shown. */
export const CAST = 1.5, CAUGHT = 2.6
/** Good strokes that are needed, and half the width of the good part of the bar. */
export const STROKES = 5, GOOD = 0.15

/** What the hands of the player do about it, set by the panel. */
export const hands = { pulling: false }
/** Seconds until something bites, and until it only plays with the bait. */
const luck = { bite: 3, nibble: 1.2 }

const patch = (change: Partial<Skill>) => useSkill.setState(({ skill }) => ({ skill: skill && { ...skill, ...change } }))
const stage = (next: Skill['stage'], more: Partial<Skill> = {}) => patch({ stage: next, since: gameClock.elapsed, ...more })

let finish: (() => void) | null = null, sing: ((stroke: number) => void) | undefined
/** `onStroke` makes the sound of every stroke, for what has a tune. */
export function beginSkill(task: Task, step: number, onDone: () => void, onStroke?: (stroke: number) => void) {
  finish = onDone
  sing = onStroke
  hands.pulling = false
  useSkill.setState({ skill: { task, step, stage: task.craft === 'fish' ? 'cast' : 'beat', since: gameClock.elapsed, gained: 0, strain: 0, last: null, tries: 0 } })
  if (task.craft === 'fish') playEffect('swing')
}
export function endSkill() {
  if (playerView.deed && ['fish', 'beat'].includes(playerView.deed.act)) playerView.deed = null
  useSkill.setState({ skill: null })
}
const cast = (last: Skill['last']) => { stage('cast', { gained: 0, strain: 0, last, tries: (useSkill.getState().skill?.tries ?? 0) + 1 }); playEffect('swing') }

/** Where the needle is on the bar, 0 to 1. It gets quicker with every good stroke. */
export const needleAt = ({ since, gained }: Skill, now = gameClock.elapsed) => 0.5 - 0.5 * Math.cos((now - since) * (2.1 + gained * 0.32))

const SOUND: Partial<Record<Task['thing'], Effect>> = { stones: 'knock', cakes: 'sizzle', coals: 'sizzle', hats: 'rustle', forge: 'clang', rope: 'splash' }

/** The button, at the right moment or not. */
export function press() {
  const { skill } = useSkill.getState()
  if (!skill) return
  if (skill.stage === 'beat') {
    if (skill.gained >= STROKES) return
    const needle = needleAt(skill), good = Math.abs(needle - 0.5) < GOOD
    if (playerView.deed) playerView.deed.beat = 0
    if (sing) sing(skill.gained)
    else playEffect(SOUND[skill.task.thing] ?? 'knock')
    patch({ gained: good ? skill.gained + 1 : skill.gained, last: good ? 'good' : needle < 0.5 ? 'early' : 'late', tries: skill.tries + 1, since: good ? gameClock.elapsed : skill.since })
    if (good && skill.gained + 1 >= STROKES) setTimeout(() => { finish?.(); endSkill() }, 500)
  } else if (skill.stage === 'wait') { playEffect('splash'); cast('early') }
  else if (skill.stage === 'bite') { playEffect('splash'); stage('reel', { gained: 0.08, strain: 0.35, last: 'good' }) }
}

/** Moves whatever is going on. Called every frame. */
export function stepSkill() {
  const { skill } = useSkill.getState(), { deed } = playerView, { delta, elapsed } = gameClock
  if (!skill) return
  if (!deed) return endSkill()
  const age = elapsed - skill.since
  if (skill.stage === 'beat') { deed.beat = (deed.beat ?? 9) + delta; return }
  deed.angling = skill.stage
  deed.beat = age
  deed.strain = skill.strain
  switch (skill.stage) {
    case 'cast':
      if (age > CAST) { luck.bite = 2.4 + Math.random() * 3.6; luck.nibble = 0.8 + Math.random() * 1.2; playEffect('splash'); stage('wait') }
      return
    case 'wait':
      if (age > luck.nibble && age < luck.bite - 0.7) { luck.nibble = age + 0.9 + Math.random() * 1.4; playEffect('nibble') }
      if (age > luck.bite) { playEffect('splash'); stage('bite') }
      return
    case 'bite':
      if (age > BITE) cast('late')
      return
    case 'reel': {
      // The fish pulls in fits and starts: hold while it rests, let go while it fights.
      const fight = Math.max(Math.sin(age * 2.3) + 0.35 * Math.sin(age * 5.1), 0), strain = clamp(skill.strain + (hands.pulling ? 0.2 + 0.85 * fight : -0.75) * delta, 0, 1), gained = clamp(skill.gained + (hands.pulling ? 1 - fight * 0.55 : -0.12) * (delta / REEL), 0, 1)
      if (hands.pulling && Math.floor(age * 11) !== Math.floor((age - delta) * 11)) playEffect('reel')
      if (strain >= 1) { playEffect('snap'); return cast('late') }
      if (gained >= 1) { playEffect('splash'); return stage('caught', { gained: 1, strain: 0.2 }) }
      return patch({ strain, gained })
    }
    case 'caught':
      if (age > CAUGHT) { finish?.(); endSkill() }
  }
}
