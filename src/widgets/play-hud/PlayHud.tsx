import { useEffect, useState } from 'react'
import { usePainted } from '@/entities/paint'
import { playerView, requestTravel, usePlayerStore } from '@/entities/player'
import { useSettings } from '@/entities/settings'
import { dayClock } from '@/entities/time-of-day'
import { t } from '@/shared/i18n'
import { formatHour, partOfDay } from '@/shared/lib/hours'
import type { Spot } from '@/shared/lib/world'
import { Hint } from './Hint'
import { Tools, type ToolsProps } from './Tools'
import { Trail, type TrailProps } from './Trail'

const ZONE_RADIUS = 95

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

interface Props extends ToolsProps, Omit<TrailProps, 'hour' | 'percent'> {
  spots: readonly Spot[]
  /** Places to jump to while testing. Everybody else travels with the map. */
  testSpots: readonly Spot[]
  /** The story has just begun, so the keys are shown again. */
  fresh: boolean
  /** In a vehicle: no travelling, and nothing to walk to. */
  aboard: boolean
  /** The hands are full, so no lessons now. */
  busy: boolean
  onVisit: (spotId: string) => void
}

/** What lies over the picture while one walks: the way in one corner, five small buttons in another, and nothing else that stays. */
export function PlayHud({ spots, testSpots, fresh, aboard, busy, onVisit, steps, tracked, sketches, marks, onStep, onJournal, onMap, onPhoto, onBag, onPause }: Props) {
  const zone = useZone(spots), rescued = usePlayerStore((state) => state.rescued), moving = usePlayerStore((state) => state.riding || state.swimming || state.rowing || state.gliding || state.sledding)
  const here = zone?.id, { percent } = usePainted(), living = useSettings((state) => state.living), hour = useHour()
  useEffect(() => { if (here && !aboard) onVisit(here) }, [here, aboard, onVisit])
  return (
    <div className="pointer-events-none absolute inset-0">
      <div data-testid="rescue" className={`absolute inset-0 bg-sea transition-opacity duration-300 ${rescued ? 'opacity-100' : 'opacity-0'}`} />
      {testSpots.length > 0 && !aboard && (
        <label className="pointer-events-auto absolute bottom-3 left-3 flex items-center gap-2 rounded-xl bg-ink/75 px-3 text-sm max-sm:top-44 max-sm:bottom-auto">
          <span>{t('Đi nhanh')}</span>
          <select
            value={zone?.id}
            onChange={(event) => {
              const spot = testSpots.find(({ id }) => id === event.target.value)
              if (spot) requestTravel(spot)
              event.target.blur()                                  // so that the arrow keys walk again
            }}
            className="min-h-11 max-w-36 cursor-pointer bg-transparent font-semibold *:text-ink"
          >
            {testSpots.map(({ id, name }) => <option key={id} value={id}>{name}</option>)}
          </select>
        </label>
      )}
      <Tools onJournal={onJournal} onMap={onMap} onPhoto={onPhoto} onBag={onBag} onPause={onPause} />
      <p className="sr-only">{partOfDay(hour)}, {formatHour(hour)}</p>
      {!aboard && <Trail steps={steps} tracked={tracked} sketches={sketches} marks={marks} hour={formatHour(hour)} percent={living ? percent : null} onStep={onStep} onMap={onMap} />}
      {!aboard && <p key={zone?.id} role="status" className="absolute inset-x-4 top-[14%] animate-zone max-sm:portrait:top-44 sideways:top-16 sideways:left-96 text-center font-hand text-2xl/[1.8] [text-shadow:0_0_2px_var(--color-ink),0_0_10px_var(--color-ink),0_1px_22px_var(--color-ink)] sm:text-3xl/[1.8]">{zone?.name}</p>}
      {!aboard && !moving && !busy && <Hint fresh={fresh} />}
    </div>
  )
}
