import { useEffect, useRef } from 'react'
import { bike, playerView, usePlayerStore } from '@/entities/player'
import { KeyCap, useSettings } from '@/entities/settings'
import { t } from '@/shared/i18n'
import { keyName } from '@/shared/lib/bindings'
import { useShortcut } from '@/shared/lib/use-shortcut'

const getOff = () => { playerView.riding = false }

/** On the bike: how fast it goes, and the way off. */
function BikePanel() {
  const speed = useRef<HTMLSpanElement>(null)
  useShortcut('act', getOff)
  useEffect(() => {
    const timer = setInterval(() => { if (speed.current) speed.current.textContent = String(Math.round(Math.abs(bike.speed) * 3.6)) }, 120)
    return () => clearInterval(timer)
  }, [])
  return (
    <div className="absolute inset-x-4 bottom-16 mx-auto flex w-fit items-center gap-4 pointer-coarse:bottom-[14%]">
      <p className="rounded-md bg-ink/75 px-4 py-2 tabular-nums"><span ref={speed} data-testid="speed" className="text-2xl font-semibold">0</span> km/h</p>
      <button type="button" onClick={getOff} className="flex min-h-12 cursor-pointer items-center gap-3 rounded-md bg-paper px-5 font-semibold text-ink shadow-lg hover:bg-white"><KeyCap action="act" className="py-0.5 text-sm" />{t('Xuống xe')}</button>
      <p className="text-sm text-shadow-lg pointer-coarse:hidden">{t('W ga, S phanh, A D bẻ lái, Shift chạy nhanh')}</p>
    </div>
  )
}

const leaveBoat = () => { playerView.rowing = false }

/** In the basket boat. */
function BoatPanel() {
  useShortcut('act', leaveBoat)
  return (
    <div className="absolute inset-x-4 bottom-16 mx-auto flex w-fit items-center gap-4 pointer-coarse:bottom-[14%]">
      <button type="button" onClick={leaveBoat} className="flex min-h-12 cursor-pointer items-center gap-3 rounded-md bg-paper px-5 font-semibold text-ink shadow-lg hover:bg-white"><KeyCap action="act" className="py-0.5 text-sm" />{t('Nhảy xuống nước')}</button>
      <p className="text-sm text-shadow-lg pointer-coarse:hidden">{t('Chèo vào bờ là tự bước xuống. Giữ Shift để chèo nhanh.')}</p>
    </div>
  )
}

/** In the sea: the air that is left, and the keys. */
function SwimPanel() {
  const bar = useRef<HTMLDivElement>(null), keys = useSettings((state) => state.keys)
  useEffect(() => {
    const timer = setInterval(() => {
      const { swim } = playerView
      if (!bar.current || !swim) return
      bar.current.style.scale = `${swim.breath} 1`
      bar.current.parentElement!.style.opacity = swim.under || swim.breath < 0.98 ? '1' : '0'
    }, 100)
    return () => clearInterval(timer)
  }, [])
  return (
    <div className="pointer-events-none absolute inset-x-4 bottom-16 mx-auto flex w-fit flex-col items-center gap-2 pointer-coarse:bottom-[8%]">
      <div role="img" aria-label={t('Hơi thở còn lại')} className="h-2.5 w-56 overflow-hidden rounded-full border border-paper/70 bg-ink/50 opacity-0 transition-opacity"><div ref={bar} className="h-full origin-left bg-paper" /></div>
      <p className="text-sm text-shadow-lg pointer-coarse:hidden">{t('Giữ {0} để lặn, {1} để ngoi lên, {2} để bơi nhanh', keyName(keys.dive), keyName(keys.jump), keyName(keys.run))}</p>
    </div>
  )
}

/** What matters while the player is not simply on foot. */
export function MovePanel() {
  const { riding, swimming, rowing } = usePlayerStore()
  return riding ? <BikePanel /> : rowing ? <BoatPanel /> : swimming ? <SwimPanel /> : null
}
