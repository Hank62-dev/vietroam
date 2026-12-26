import { useEffect, useRef } from 'react'
import { KeyCap } from '@/entities/settings'
import { useSkill, type Skill } from '@/entities/task'
import { t } from '@/shared/i18n'
import { bindings } from '@/shared/lib/bindings'
import { useShortcut } from '@/shared/lib/use-shortcut'
import { Dock } from '@/shared/ui/dock'
import { Icon } from '@/shared/ui/icons'
import { endSkill, GOOD, hands, needleAt, press, STROKES } from './skill'

/** As short as somebody would call it over. */
function wordsFor({ stage, last, tries, strain, gained, task }: Skill) {
  switch (stage) {
    case 'cast': return tries && last === 'early' ? t('Giật sớm quá, quăng lại') : tries && last === 'late' ? t('Sổng mất rồi, quăng lại') : t('Quăng câu…')
    case 'wait': return t('Chờ phao chìm')
    case 'bite': return t('Cá cắn, giật ngay!')
    case 'reel': return strain > TIGHT ? t('Thả ra, đứt dây!') : t('Giữ để kéo')
    case 'caught': return t('Được một con rồi!')
    case 'beat': return last === 'good' ? t('Đúng nhịp!') : last ? t('Lệch nhịp rồi') : gained === 0 ? t('Bấm khi kim vào vạch đỏ') : task.prompt
  }
}

/** How tight the line may get before it is time to let go. */
const TIGHT = 0.6
/** Half the way of the needle around the dial, in degrees. Its middle is at the top. */
const SWING = 130
const RING = { r: 27, long: 2 * Math.PI * 27 }

/** The needle runs to and fro without React, sixty times a second. */
function Needle({ skill }: { skill: Skill }) {
  const needle = useRef<SVGLineElement>(null)
  useEffect(() => {
    let frame = requestAnimationFrame(function draw() {
      needle.current?.setAttribute('transform', `rotate(${(needleAt(skill) - 0.5) * 2 * SWING} 32 32)`)
      frame = requestAnimationFrame(draw)
    })
    return () => cancelAnimationFrame(frame)
  }, [skill])
  return <line ref={needle} x1="32" y1="11.5" x2="32" y2="1.5" stroke="#fff8e6" strokeWidth="4" strokeLinecap="round" />
}

/** The button and the gauge in one. Its rim is the line that is in, or the beat; what swells inside is how tight the line is. */
function Dial({ skill }: { skill: Skill }) {
  const { stage, gained, strain } = skill, beating = stage === 'beat', part = beating ? (GOOD * 2 * 2 * SWING) / 360 : gained
  return (
    <svg viewBox="0 0 64 64" aria-hidden="true" className="absolute inset-0">
      <circle cx="32" cy="32" r="31" className="fill-ink" />
      <circle cx="32" cy="32" r={22 * strain} className={strain > TIGHT ? 'fill-seal' : 'fill-sea'} />
      <circle cx="32" cy="32" r={RING.r} fill="none" strokeWidth="5" className="stroke-paper/20" />
      <circle cx="32" cy="32" r={RING.r} fill="none" strokeWidth="5" strokeDasharray={`${part * RING.long} ${RING.long}`} transform={`rotate(${beating ? -90 - part * 180 : -90} 32 32)`} className={beating ? 'stroke-seal' : 'stroke-[#ffc93c]'} />
      {beating && <Needle skill={skill} />}
    </svg>
  )
}

/** What asks for a feeling for the right moment: a float that goes under, a line that must not break, a steady beat. */
export function SkillPanel() {
  const skill = useSkill((state) => state.skill), reeling = skill?.stage === 'reel', busy = skill !== null
  useShortcut('act', press, busy)
  useShortcut('Escape', endSkill, busy)
  useEffect(() => {
    if (!busy) return
    const hold = (on: boolean) => ({ code }: KeyboardEvent) => { if (code === bindings.act) hands.pulling = on }, down = hold(true), up = hold(false), letGo = () => { hands.pulling = false }
    addEventListener('keydown', down)
    addEventListener('keyup', up)
    addEventListener('pointerup', letGo)
    addEventListener('blur', letGo)
    return () => { letGo(); removeEventListener('keydown', down); removeEventListener('keyup', up); removeEventListener('pointerup', letGo); removeEventListener('blur', letGo) }
  }, [busy])
  if (!skill) return null
  const { stage, gained } = skill, words = wordsFor(skill), beating = stage === 'beat', name = beating ? skill.task.prompt : reeling ? t('Giữ để kéo') : t('Giật cần')
  return (
    <Dock label={skill.task.title} urgent={stage === 'bite'}>
      {stage !== 'caught' && (
        <button type="button" aria-label={name} onPointerDown={() => { hands.pulling = true; press() }} onClick={(event) => { if (event.detail === 0) press() }} className={`relative grid size-16 shrink-0 cursor-pointer touch-none place-items-center rounded-full transition-transform select-none active:scale-95 pointer-coarse:size-20 ${stage === 'cast' ? 'opacity-50' : ''} ${stage === 'bite' ? 'animate-pulse' : ''}`}>
          <Dial skill={skill} />
          <KeyCap action="act" className="relative border-transparent px-0! text-lg font-bold" />
        </button>
      )}
      <span className="flex min-w-34 flex-col gap-1 px-3.5">
        <b aria-live="polite" className="text-[0.9375rem]/tight font-semibold text-pretty">{words}</b>
        {beating && <span className="flex gap-1.5" role="img" aria-label={t('{0} trên {1}', gained, STROKES)}>{Array.from({ length: STROKES }, (_, i) => <span key={i} className={`size-2 rounded-full ${i < gained ? 'bg-[#ffc93c]' : 'bg-paper/30'}`} />)}</span>}
      </span>
      {stage !== 'caught' && <button type="button" aria-label={t('Nghỉ tay')} title={t('Nghỉ tay')} onClick={endSkill} className="mr-1.5 grid size-9 shrink-0 cursor-pointer place-items-center rounded-full opacity-75 hover:bg-paper/15 hover:opacity-100 [&_svg]:size-4.5 [&_svg]:fill-none [&_svg]:stroke-current [&_svg]:stroke-2 [&_svg]:[stroke-linecap:round]"><Icon name="close" /></button>}
    </Dock>
  )
}
