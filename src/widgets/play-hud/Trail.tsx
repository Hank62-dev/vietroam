import { useEffect, useState } from 'react'
import { MiniMap, muteWay, useWay } from '@/features/navigate'
import { t } from '@/shared/i18n'
import { Icon, type IconName } from '@/shared/ui/icons'

/** One thing there is to do. */
export interface TrailStep { id: string; title: string; now: string; done: number; all: number }

export interface TrailProps {
  steps: readonly TrailStep[]
  /** The step one is led to. Null on the way to some other place. */
  tracked: string | null
  /** Pages of the journal: how many have their colours, and how many there are. */
  sketches: { done: number; all: number }
  /** Where the other steps are. */
  marks: readonly { x: number; z: number }[]
  hour: string
  /** How much of the place has its colours back, if that is shown at all. */
  percent: number | null
  onStep: (id: string) => void
  onMap: () => void
}

const TURNS: Record<'straight' | 'left' | 'right' | 'back', IconName> = { straight: 'straight', left: 'left', right: 'right', back: 'round' }

/** What a guide who walks ahead would say. */
function useDirections(): { icon: IconName; text: string } {
  const { goal, legs, leg, metres, turn, ahead, arrived, muted } = useWay()
  if (!goal) return { icon: 'flag', text: t('Cứ thả bước theo gió') }
  if (arrived) return { icon: 'flag', text: t('Tới nơi rồi') }
  if (!legs) return { icon: 'steps', text: t('Đang tìm đường…') }
  if (legs.length === 0) return { icon: 'steps', text: t('Nhắm hướng chấm đỏ mà đi') }
  if (muted) return { icon: 'steps', text: t('Còn {0} m', metres) }
  const boat = legs[leg]?.then
  if (boat && ahead < 6 && turn === 'straight') return { icon: 'boat', text: t('Lên đây để tới {0}', boat.name) }
  if (turn === 'back') return { icon: TURNS.back, text: t('Quay lại phía sau') }
  if (turn === 'straight') return { icon: TURNS.straight, text: t('Đi thẳng, còn {0} m', metres) }
  const side = turn === 'left' ? t('Rẽ trái') : t('Rẽ phải')
  return { icon: TURNS[turn], text: ahead > 0 ? t('{0} sau {1} m', side, ahead) : side }
}

/** How long the whole story of a new step stays on the screen, in seconds. */
const TELL = 14

/** The round map with one line beside it: where to, and which way. Everything else unfolds from there. */
export function Trail({ steps, tracked, sketches, marks, hour, percent, onStep, onMap }: TrailProps) {
  const { icon, text } = useDirections(), goal = useWay((state) => state.goal), muted = useWay((state) => state.muted), [open, setOpen] = useState(false), [told, setTold] = useState<string | null>(null)
  const step = steps.find(({ id }) => id === tracked), title = step?.title ?? goal?.name ?? t('Nơi này đã trọn một trang'), key = step ? `${step.id} ${step.title} ${step.now}` : ''
  useEffect(() => {
    if (!key) return
    const timer = setTimeout(() => setTold(key), TELL * 1000)
    return () => clearTimeout(timer)
  }, [key])
  return (
    <div className="absolute top-17 left-3 flex items-start gap-2.5 sm:top-4 sm:left-4 sm:gap-3 sideways:top-3">
      <button type="button" onClick={onMap} aria-label={t('Mở bản đồ nơi này')} className="group pointer-events-auto relative size-21 shrink-0 cursor-pointer rounded-full sm:size-34 sideways:size-21">
        {/* The rim is a ring of paint that closes as the place gets its colours back. */}
        <span aria-hidden className="absolute inset-0 rounded-full shadow-[0_3px_14px_rgb(18_52_58/0.45)]" style={{ background: percent === 0 ? '#fff8e6' : `conic-gradient(from 0deg, #1f8f9a, #6fa84a ${(percent ?? 100) * 0.4}%, #e3ae3a ${(percent ?? 100) * 0.75}%, #c9452f ${percent ?? 100}%, #fff8e6 ${percent ?? 100}%)` }} />
        <span className="absolute inset-1 overflow-hidden rounded-full border-2 border-[#fff8e6] sm:inset-1.5"><MiniMap marks={marks} /></span>
        <span className="absolute inset-x-0 -bottom-1.5 mx-auto w-fit rounded-full bg-ink px-2.5 text-xs/5 font-bold tabular-nums max-sm:hidden sideways:hidden">{hour}</span>
      </button>
      <div className="flex w-64 flex-col items-start gap-1.5 max-sm:w-[min(16rem,calc(100vw-7.5rem))] sm:mt-1 sm:w-68 sideways:mt-0">
        {open && (
          <ul aria-label={t('Việc đang dở')} className="pointer-events-auto w-full animate-rise order-last max-h-[calc(100dvh-13rem)] overflow-y-auto overscroll-contain rounded-xl sideways:max-h-[calc(100dvh-8.5rem)] bg-ink/90">
            {steps.map(({ id, title, now, done, all }) => (
              <li key={id}>
                <button type="button" aria-pressed={id === tracked} onClick={() => { onStep(id); setOpen(false) }} className="flex w-full cursor-pointer items-start gap-3 px-3.5 py-2.5 text-left hover:bg-paper/12 aria-pressed:bg-paper/12">
                  <span aria-hidden className={`mt-1.5 size-2.5 shrink-0 rounded-full border-2 ${id === tracked ? 'border-[#ffc93c] bg-[#ffc93c]' : 'border-paper/70'}`} />
                  <span className="min-w-0 flex-1 text-sm"><b className="block font-semibold">{title}{all > 1 && done > 0 && ` ${done}/${all}`}</b><span className="block text-pretty opacity-85">{now}</span></span>
                </button>
              </li>
            ))}
            <li className="border-t border-paper/20">
              <button type="button" onClick={() => muteWay(!muted)} className="flex min-h-11 w-full cursor-pointer items-center gap-3 px-3 text-left text-sm font-semibold hover:bg-paper/12 [&_svg]:size-4 [&_svg]:fill-current"><Icon name="steps" />{muted ? t('Hiện dấu chân dẫn đường') : t('Tắt dấu chân, để tôi tự tìm')}</button>
            </li>
          </ul>
        )}
        <button type="button" aria-expanded={open} onClick={() => setOpen(!open)} className="pointer-events-auto w-full cursor-pointer rounded-xl bg-ink/75 px-3.5 py-2 text-left hover:bg-ink">
          <span className="flex items-center justify-between gap-2">
            <b className="truncate text-[0.9375rem] font-bold">{title}{step && step.all > 1 && step.done > 0 && ` ${step.done}/${step.all}`}</b>
            <span className="shrink-0 text-xs tabular-nums opacity-85" aria-label={t('Đã tô màu {0}/{1} trang', sketches.done, sketches.all)}>{sketches.done}/{sketches.all}</span>
          </span>
          {step && told !== key && <span className="block text-sm text-pretty opacity-90 max-sm:line-clamp-2 sideways:line-clamp-2">{step.now}</span>}
          <span className="mt-0.5 flex items-center gap-2 text-sm font-semibold text-[#ffd98a] tabular-nums [&_svg]:size-4.5 [&_svg]:shrink-0 [&_svg]:fill-none [&_svg]:stroke-current [&_svg]:stroke-[2.4] [&_svg]:[stroke-linecap:round] [&_svg]:[stroke-linejoin:round]"><Icon name={icon} />{text}</span>
        </button>
      </div>
    </div>
  )
}
