import { useEffect, useRef } from 'react'
import { KeyCap } from '@/entities/settings'
import { useSkill, type Skill } from '@/entities/task'
import { t } from '@/shared/i18n'
import { bindings } from '@/shared/lib/bindings'
import { useShortcut } from '@/shared/lib/use-shortcut'
import { endSkill, GOOD, hands, needleAt, press, STROKES } from './skill'

function wordsFor({ stage, last, tries, task }: Skill) {
  switch (stage) {
    case 'cast': return last === 'early' ? t('Giật sớm quá, cá chưa cắn. Quăng lại nào.') : tries && last === 'late' ? t('Sổng mất rồi. Quăng lại nào.') : t('Quăng câu…')
    case 'wait': return t('Chờ phao chìm hẳn rồi mới giật.')
    case 'bite': return t('Cá cắn! Giật ngay!')
    case 'reel': return t('Giữ để thu dây. Cá vùng thì thả ra, kẻo đứt dây.')
    case 'caught': return t('Được một con rồi!')
    case 'beat': return last === 'good' ? t('Đúng nhịp!') : last ? t('Lệch nhịp rồi, thử lại.') : task.thing === 'cakes' ? t('Bấm khi kim vào giữa để lật bánh đúng lúc.') : t('Bấm khi kim vào giữa.')
  }
}

/** The needle runs to and fro without React, sixty times a second. */
function Needle({ skill }: { skill: Skill }) {
  const needle = useRef<HTMLSpanElement>(null)
  useEffect(() => {
    let frame = requestAnimationFrame(function draw() {
      needle.current?.style.setProperty('left', `${needleAt(skill) * 100}%`)
      frame = requestAnimationFrame(draw)
    })
    return () => cancelAnimationFrame(frame)
  }, [skill])
  return (
    <span aria-hidden className="relative block h-4 rounded-full bg-ink/15">
      <span className="absolute inset-y-0 rounded-full bg-seal/80" style={{ left: `${(0.5 - GOOD) * 100}%`, width: `${GOOD * 200}%` }} />
      <span ref={needle} className="absolute -inset-y-1 w-1 -translate-x-1/2 rounded-full bg-ink" />
    </span>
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
  const { stage, gained, strain } = skill, words = wordsFor(skill)
  return (
    <section aria-label={skill.task.title} className="absolute inset-x-3 bottom-5 mx-auto flex w-fit max-w-full min-w-72 animate-rise flex-col gap-3 rounded-md bg-paper p-4 text-ink shadow-2xl sm:min-w-96">
      <p aria-live="polite" className={`text-center font-semibold text-pretty ${stage === 'bite' ? 'text-lg text-seal' : ''}`}>{words}</p>
      {stage === 'beat' && (
        <>
          <Needle skill={skill} />
          <p className="flex justify-center gap-2" aria-label={t('{0} trên {1}', gained, STROKES)}>{Array.from({ length: STROKES }, (_, i) => <span key={i} aria-hidden className={`size-3 rounded-full border-2 border-seal ${i < gained ? 'bg-seal' : ''}`} />)}</p>
        </>
      )}
      {reeling && (
        <div className="grid grid-cols-[auto_1fr] items-center gap-x-3 gap-y-2 text-sm">
          <span>{t('Dây thu')}</span><span aria-hidden className="h-3 overflow-hidden rounded-full bg-ink/15"><span className="block h-full origin-left bg-sea" style={{ transform: `scaleX(${gained})` }} /></span>
          <span>{t('Sức căng')}</span><span aria-hidden className="h-3 overflow-hidden rounded-full bg-ink/15"><span className={`block h-full origin-left ${strain > 0.72 ? 'bg-seal' : 'bg-ink/60'}`} style={{ transform: `scaleX(${strain})` }} /></span>
        </div>
      )}
      {stage !== 'caught' && (
        <div className="flex gap-2">
          <button type="button" onPointerDown={() => { hands.pulling = true; press() }} onClick={(event) => { if (event.detail === 0) press() }} className={`flex min-h-12 flex-1 cursor-pointer touch-none items-center justify-center gap-3 rounded-md px-5 font-semibold text-paper select-none ${stage === 'bite' ? 'bg-seal' : 'bg-ink'}`}>
            <KeyCap action="act" className="py-0.5 text-sm" />{stage === 'beat' ? skill.task.prompt : reeling ? t('Giữ để kéo') : t('Giật cần')}
          </button>
          <button type="button" onClick={endSkill} className="min-h-12 cursor-pointer rounded-md border border-ink/30 px-4 font-semibold">{t('Nghỉ tay')}</button>
        </div>
      )}
    </section>
  )
}
