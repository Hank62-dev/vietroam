import { useEffect, useState } from 'react'
import { useSettings } from '@/entities/settings'
import { t } from '@/shared/i18n'
import { keyName, type Action } from '@/shared/lib/bindings'
import { Icon, type IconName } from '@/shared/ui/icons'

export interface ToolsProps { onPhoto: () => void; onBag: () => void; onJournal: () => void; onMap: () => void; onPause: () => void }

/** Seconds after which the buttons step back, when nobody moves the mouse. */
const REST = 5

/** Whether the hand is on the mouse and the mouse is free to press something. */
function useAwake() {
  const [awake, setAwake] = useState(true)
  useEffect(() => {
    let timer = setTimeout(() => setAwake(false), REST * 1000)
    const wake = () => {
      if (document.pointerLockElement) return
      clearTimeout(timer)
      timer = setTimeout(() => setAwake(false), REST * 1000)
      setAwake(true)
    }
    addEventListener('pointermove', wake)
    return () => { clearTimeout(timer); removeEventListener('pointermove', wake) }
  }, [])
  return awake
}

/** Five small buttons that fade while one walks. The letter on each is its key. */
export function Tools({ onPhoto, onBag, onJournal, onMap, onPause }: ToolsProps) {
  const awake = useAwake(), keys = useSettings((state) => state.keys)
  const tools: [name: string, icon: IconName, press: () => void, key?: Action][] = [
    [t('Máy ảnh'), 'camera', onPhoto, 'photo'], [t('Giỏ đồ'), 'bag', onBag, 'bag'], [t('Sổ tay'), 'book', onJournal, 'journal'], [t('Bản đồ'), 'map', onMap, 'map'], [t('Tạm dừng'), 'pause', onPause],
  ]
  return (
    <nav aria-label={t('Đồ nghề')} className={`absolute top-3 right-3 flex gap-1.5 transition-opacity duration-500 focus-within:opacity-100 hover:opacity-100 sm:top-4 sm:right-4 pointer-coarse:opacity-95 ${awake ? '' : 'opacity-45'}`}>
      {tools.map(([name, icon, press, key]) => (
        <button key={name} type="button" aria-label={name} onClick={press} className="group pointer-events-auto relative grid size-11 cursor-pointer place-items-center rounded-full bg-ink/70 text-paper hover:bg-ink focus-visible:bg-ink [&_svg]:size-5.5 [&_svg]:fill-none [&_svg]:stroke-current [&_svg]:stroke-[1.8] [&_svg]:[stroke-linecap:round] [&_svg]:[stroke-linejoin:round]">
          <Icon name={icon} />
          {key && <kbd aria-hidden className="absolute -right-0.5 -bottom-1 grid min-w-4.5 place-items-center rounded bg-paper px-1 font-sans text-[0.6875rem]/[1.125rem] font-bold text-ink pointer-coarse:hidden">{keyName(keys[key])}</kbd>}
          <span aria-hidden className="absolute top-full right-0 mt-2.5 hidden rounded bg-ink px-2.5 py-1 text-sm font-semibold whitespace-nowrap group-hover:block group-focus-visible:block pointer-coarse:hidden!">{name}</span>
        </button>
      ))}
    </nav>
  )
}
