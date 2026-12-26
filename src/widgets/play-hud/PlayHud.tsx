import { useEffect, useState } from 'react'
import { usePainted } from '@/entities/paint'
import { playerView, requestTravel, usePlayerStore } from '@/entities/player'
import { KeyCap, useSettings } from '@/entities/settings'
import { dayClock } from '@/entities/time-of-day'
import { t } from '@/shared/i18n'
import { KeyHints } from './KeyHints'
import { formatHour, partOfDay } from '@/shared/lib/hours'
import type { Spot } from '@/shared/lib/world'

const ZONE_RADIUS = 95, HINT_SECONDS = 16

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
  /** What people here wait for, and how far each of it is. */
  favours: readonly { id: string; title: string; now: string; done: number; all: number }[]
  /** The story has just begun, so the keys are shown again. */
  fresh: boolean
  /** In a vehicle: no travelling, and nothing to walk to. */
  aboard: boolean
  onVisit: (spotId: string) => void
  onJournal: () => void
  onMap: () => void
  onPhoto: () => void
  onBag: () => void
  onPause: () => void
}

export function PlayHud({ spots, reachable, extraSpots, goal, favours, fresh, aboard, onVisit, onJournal, onMap, onPhoto, onBag, onPause }: Props) {
  const zone = useZone(spots), rescued = usePlayerStore((state) => state.rescued), moving = usePlayerStore((state) => state.riding || state.swimming || state.rowing), [hint, setHint] = useState(fresh || !hinted)
  useEffect(() => {
    const timer = setTimeout(() => { hinted = true; setHint(false) }, HINT_SECONDS * 1000)
    return () => clearTimeout(timer)
  }, [])

  const here = zone?.id, { percent } = usePainted(), living = useSettings((state) => state.living)
  useEffect(() => { if (here && !aboard) onVisit(here) }, [here, aboard, onVisit])

  const places = [...spots.filter(({ id }) => id === here || reachable.includes(id)), ...extraSpots], hour = useHour()
  const button = 'pointer-events-auto flex min-h-11 cursor-pointer items-center gap-2 rounded-md bg-ink/75 px-3 font-semibold whitespace-nowrap sm:px-4 hover:bg-ink'
  return (
    <div className="pointer-events-none absolute inset-0">
      <div data-testid="rescue" className={`absolute inset-0 bg-sea transition-opacity duration-300 ${rescued ? 'opacity-100' : 'opacity-0'}`} />
      {/* Phones get two short rows: buttons, then places. Wider screens fit everything on one. */}
      <div className="absolute inset-x-3 top-3 grid grid-cols-[auto_auto_auto_1fr_auto] items-start gap-2 sm:inset-x-4 sm:top-4 sm:grid-cols-[auto_auto_auto_auto_1fr_auto_auto]">
        <button type="button" onClick={onPhoto} className={button}>{t('Máy ảnh')} <KeyCap action="photo" /></button>
        <button type="button" onClick={onBag} className={button}>{t('Giỏ đồ')} <KeyCap action="bag" /></button>
        <button type="button" onClick={onJournal} className={button}>{t('Sổ tay')} <KeyCap action="journal" /></button>
        <button type="button" onClick={onMap} className={`${button} justify-self-start max-sm:hidden`}>{t('Bản đồ')} <KeyCap action="map" /></button>
        <button type="button" onClick={onPause} className={`${button} col-start-5 row-start-1 sm:col-start-7`}>{t('Tạm dừng')}</button>
        {!aboard && places.length > 1 && <label className={`${button} text-sm max-sm:col-span-5 max-sm:w-fit sm:col-start-6 sm:row-start-1`}>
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
        <p className="col-span-full w-fit max-w-sm rounded-md bg-ink/75 px-4 py-2 text-sm text-pretty"><span className="block text-xs tabular-nums opacity-80">{partOfDay(hour)}, {formatHour(hour)}</span>{goal}
          {living && <span className="mt-2 flex items-center gap-2 text-xs tabular-nums"><span aria-hidden className="h-1.5 flex-1 overflow-hidden rounded-full bg-paper/25"><span className="block h-full origin-left rounded-full bg-paper transition-transform duration-700" style={{ transform: `scaleX(${percent / 100})` }} /></span>{t('Đã lên màu {0}%', percent)}</span>}
        </p>
        {favours.length > 0 && !aboard && (
          <ul aria-label={t('Việc đang dở')} className="col-span-full flex max-w-sm flex-col gap-px overflow-hidden rounded-md max-sm:max-w-64 [@media(max-height:30rem)]:hidden">
            {favours.map(({ id, title, now, done, all }) => (
              <li key={id} className="bg-ink/75 px-4 py-2 text-sm">
                <span className="flex items-baseline justify-between gap-3 font-semibold">{title}{all > 1 && done > 0 && <span className="tabular-nums">{done}/{all}</span>}</span>
                <span className="block text-xs text-pretty opacity-85 max-sm:hidden">{now}</span>
              </li>
            ))}
          </ul>
        )}
        {!aboard && <p key={zone?.id} role="status" className="col-span-full animate-zone text-center font-hand text-2xl/[1.8] [text-shadow:0_0_2px_var(--color-ink),0_0_10px_var(--color-ink),0_1px_22px_var(--color-ink)] sm:text-3xl/[1.8] lg:absolute lg:inset-x-0 lg:top-14">{zone?.name}</p>}
      </div>
      <KeyHints shown={hint && !aboard && !moving} />
    </div>
  )
}
