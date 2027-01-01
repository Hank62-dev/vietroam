import { useEffect, useRef, useState, type ReactNode } from 'react'
import { bike, playerView, usePlayerStore } from '@/entities/player'
import { KeyButton, useSettings } from '@/entities/settings'
import { t } from '@/shared/i18n'
import { keyName } from '@/shared/lib/bindings'
import { useShortcut } from '@/shared/lib/use-shortcut'
import { Dock, DockText } from '@/shared/ui/dock'

const taught = new Set<string>()
/** What the keys do, said once and only for a while. */
function Lesson({ of, alone = false, children }: { of: string; alone?: boolean; children: ReactNode }) {
  const [shown, setShown] = useState(!taught.has(of))
  useEffect(() => {
    const timer = setTimeout(() => { taught.add(of); setShown(false) }, 7000)
    return () => clearTimeout(timer)
  }, [of])
  if (!shown) return null
  const words = <div className="pointer-coarse:hidden"><DockText>{children}</DockText></div>
  return alone ? <Dock>{words}</Dock> : words
}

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
    <Dock>
      <p className="pl-4 text-sm tabular-nums"><span ref={speed} data-testid="speed" className="mr-1 inline-block min-w-7 text-right text-xl/none font-bold">0</span>km/h</p>
      <KeyButton onPress={getOff}>{t('Xuống xe')}</KeyButton>
      <Lesson of="ride">{t('W ga, S phanh, A D bẻ lái')}</Lesson>
    </Dock>
  )
}

const leaveBoat = () => { playerView.rowing = false }

/** In the basket boat. */
function BoatPanel() {
  useShortcut('act', leaveBoat)
  return <Dock><KeyButton onPress={leaveBoat}>{t('Nhảy xuống nước')}</KeyButton><Lesson of="row">{t('Chèo vào bờ là tự bước xuống')}</Lesson></Dock>
}

/** Under the paraglider: how high it still is. */
function GlidePanel() {
  const high = useRef<HTMLSpanElement>(null)
  useEffect(() => {
    const timer = setInterval(() => { if (high.current && playerView.gliding) high.current.textContent = String(Math.max(Math.round(playerView.gliding.high), 0)) }, 150)
    return () => clearInterval(timer)
  }, [])
  return (
    <Dock>
      <p className="px-4 text-sm tabular-nums"><span ref={high} data-testid="height" className="mr-1 inline-block min-w-7 text-right text-xl/none font-bold">0</span>{t('m trên mặt đất')}</p>
      <Lesson of="glide">{t('A D nghiêng cánh, W lao xuống, S thả chậm')}</Lesson>
    </Dock>
  )
}

/** On a board on the sand: how fast it goes. */
function SledPanel() {
  const speed = useRef<HTMLSpanElement>(null)
  useEffect(() => {
    const timer = setInterval(() => { if (speed.current && playerView.sledding) speed.current.textContent = String(Math.round(playerView.sledding.speed * 3.6)) }, 120)
    return () => clearInterval(timer)
  }, [])
  return (
    <Dock>
      <p className="px-4 text-sm tabular-nums"><span ref={speed} data-testid="speed" className="mr-1 inline-block min-w-7 text-right text-xl/none font-bold">0</span>km/h</p>
      <Lesson of="sled">{t('A D nghiêng ván, W chúi người cho mau, S ghì gót chân xuống cát')}</Lesson>
    </Dock>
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
    <div className="pointer-events-none">
      <div role="img" aria-label={t('Hơi thở còn lại')} className="absolute inset-x-0 bottom-20 mx-auto h-1.5 w-40 overflow-hidden rounded-full bg-ink/60 opacity-0 transition-opacity pointer-coarse:bottom-[24%]"><div ref={bar} className="h-full origin-left bg-paper" /></div>
      <Lesson of="swim" alone>{t('Giữ {0} để lặn, {1} để ngoi lên, {2} để bơi nhanh', keyName(keys.dive), keyName(keys.jump), keyName(keys.run))}</Lesson>
    </div>
  )
}

/** What matters while the player is not simply on foot. */
export function MovePanel() {
  const { riding, swimming, rowing, gliding, sledding } = usePlayerStore()
  return riding ? <BikePanel /> : rowing ? <BoatPanel /> : gliding ? <GlidePanel /> : sledding ? <SledPanel /> : swimming ? <SwimPanel /> : null
}
