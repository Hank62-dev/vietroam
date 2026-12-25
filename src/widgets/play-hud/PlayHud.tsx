import { useEffect, useState } from 'react'
import { playerView, requestTravel, usePlayerStore } from '@/entities/player'
import { KeyCap, useSettings } from '@/entities/settings'
import { dayClock } from '@/entities/time-of-day'
import { t } from '@/shared/i18n'
import { keyName } from '@/shared/lib/bindings'
import { formatHour, partOfDay } from '@/shared/lib/hours'
import type { Spot } from '@/shared/lib/world'

const ZONE_RADIUS = 95, HINT_SECONDS = 12

// The hints are for the first visit; coming back from the journal must not repeat them.
let hinted = false

/** Name of the nearest zone, checked a few times a second. */
function useZone(spots: readonly Spot[]) {
  const [zone, setZone] = useState(spots[0])
  useEffect(() => {
    const look = () => {
      const { x, z } = playerView.position, away = ({ position }: Spot) => Math.hypot(position[0] - x, position[2] - z)
      const nearest = spots.reduce((best, spot) => (away(spot) < away(best) ? spot : best))
      if (away(nearest) < ZONE_RADIUS) setZone(nearest)
    }
    const timer = setInterval(look, 300)
    return () => clearInterval(timer)
  }, [spots])
  return zone
}

/** The time of day, in steps large enough not to redraw all the time. */
function useHour() {
  const [hour, setHour] = useState(() => dayClock.hour)
  useEffect(() => {
    const timer = setInterval(() => setHour(Math.floor(dayClock.hour * 6) / 6), 400)
    return () => clearInterval(timer)
  }, [])
  return hour
}

interface Props {
  spots: readonly Spot[]
  /** Ids of the places the player may travel back to. */
  reachable: readonly string[]
  /** More places to jump to, for testing. */
  extraSpots: readonly Spot[]
  /** What to do next. */
  goal: string
  hasJournal: boolean
  /** In a vehicle: no travelling, and nothing to walk to. */
  aboard: boolean
  onVisit: (spotId: string) => void
  onJournal: () => void
  onPhoto: () => void
  onBag: () => void
  onPause: () => void
}

export function PlayHud({ spots, reachable, extraSpots, goal, hasJournal, aboard, onVisit, onJournal, onPhoto, onBag, onPause }: Props) {
  const zone = useZone(spots), rescued = usePlayerStore((state) => state.rescued), moving = usePlayerStore((state) => state.riding || state.swimming || state.rowing), [hint, setHint] = useState(!hinted)
  useEffect(() => {
    const timer = setTimeout(() => { hinted = true; setHint(false) }, HINT_SECONDS * 1000)
    return () => clearTimeout(timer)
  }, [])

  const here = zone?.id, keys = useSettings((state) => state.keys)
  useEffect(() => { if (here && !aboard) onVisit(here) }, [here, aboard, onVisit])

  const places = [...spots.filter(({ id }) => id === here || reachable.includes(id)), ...extraSpots], hour = useHour()
  const button = 'pointer-events-auto flex min-h-11 cursor-pointer items-center gap-2 rounded-md bg-ink/75 px-3 font-semibold whitespace-nowrap sm:px-4 hover:bg-ink'
  return (
    <div className="pointer-events-none absolute inset-0">
      <div data-testid="rescue" className={`absolute inset-0 bg-sea transition-opacity duration-300 ${rescued ? 'opacity-100' : 'opacity-0'}`} />
      {/* Phones get two short rows: buttons, then places. Wider screens fit everything on one. */}
      <div className="absolute inset-x-3 top-3 grid grid-cols-[auto_auto_auto_1fr_auto] items-start gap-2 sm:inset-x-4 sm:top-4 sm:grid-cols-[auto_auto_auto_1fr_auto_auto]">
        <button type="button" onClick={onPhoto} className={button}>{t('Máy ảnh')} <KeyCap action="photo" /></button>
        <button type="button" onClick={onBag} className={button}>{t('Giỏ đồ')} <KeyCap action="bag" /></button>
        {hasJournal ? <button type="button" onClick={onJournal} className={button}>{t('Sổ tay')} <KeyCap action="journal" /></button> : <span />}
        <button type="button" onClick={onPause} className={`${button} col-start-5 row-start-1 sm:col-start-6`}>{t('Tạm dừng')}</button>
        {!aboard && places.length > 1 && <label className={`${button} text-sm max-sm:col-span-5 max-sm:w-fit sm:col-start-5 sm:row-start-1`}>
          <span>{t('Đi nhanh')}</span>
          <select
            value={zone?.id}
            onChange={(event) => {
              const spot = places.find(({ id }) => id === event.target.value)
              if (spot) requestTravel(spot)
              event.target.blur()                                  // so that the arrow keys walk again
            }}
            className="min-h-11 max-w-48 cursor-pointer bg-transparent font-semibold *:text-ink"
          >
            {places.map(({ id, name }) => <option key={id} value={id}>{name}</option>)}
          </select>
        </label>}
        <p className="col-span-full w-fit max-w-sm rounded-md bg-ink/75 px-4 py-2 text-sm text-pretty"><span className="block text-xs tabular-nums opacity-80">{partOfDay(hour)}, {formatHour(hour)}</span>{goal}</p>
        {!aboard && <p key={zone?.id} role="status" className="col-span-full animate-zone text-center font-hand text-2xl/[1.8] text-shadow-lg sm:text-3xl/[1.8] lg:absolute lg:inset-x-0 lg:top-14">{zone?.name}</p>}
      </div>
      <p className={`absolute inset-x-6 bottom-8 text-center text-shadow-lg pointer-coarse:right-28 pointer-coarse:text-left transition-opacity duration-700 ${hint && !aboard && !moving ? '' : 'opacity-0'}`}>
        <span className="pointer-coarse:hidden">{[t('{0} đi', [keys.forward, keys.left, keys.back, keys.right].map(keyName).join(' ')), t('{0} chạy', keyName(keys.run)), t('{0} nhảy', keyName(keys.jump)), t('bấm vào cảnh rồi rê chuột để nhìn quanh'), t('{0} để thả chuột', 'Esc')].join(' · ')}</span>
        <span className="hidden pointer-coarse:inline">{t('Kéo bên trái để đi, đẩy hết cỡ để chạy. Kéo bên phải để nhìn quanh.')}</span>
      </p>
    </div>
  )
}
