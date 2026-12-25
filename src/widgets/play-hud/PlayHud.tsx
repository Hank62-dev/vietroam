import { useEffect, useState } from 'react'
import { playerView, requestTravel, usePlayerStore } from '@/entities/player'
import type { Spot } from '@/shared/lib/world'

const ZONE_RADIUS = 95, HINT_SECONDS = 12

/** Name of the nearest zone, checked a few times a second. */
function useZone(spots: Spot[]) {
  const [zone, setZone] = useState(spots[0])
  useEffect(() => {
    const timer = setInterval(() => {
      const { x, z } = playerView.position, away = ({ position }: Spot) => Math.hypot(position[0] - x, position[2] - z)
      const nearest = spots.reduce((best, spot) => (away(spot) < away(best) ? spot : best))
      if (away(nearest) < ZONE_RADIUS) setZone(nearest)
    }, 300)
    return () => clearInterval(timer)
  }, [spots])
  return zone
}

export function PlayHud({ spots, onLeave }: { spots: Spot[]; onLeave: () => void }) {
  const zone = useZone(spots), rescued = usePlayerStore((state) => state.rescued), [hint, setHint] = useState(true)
  useEffect(() => {
    const timer = setTimeout(() => setHint(false), HINT_SECONDS * 1000)
    return () => clearTimeout(timer)
  }, [])

  const button = 'pointer-events-auto min-h-11 cursor-pointer rounded-md bg-ink/75 px-4 font-semibold hover:bg-ink'
  return (
    <div className="pointer-events-none absolute inset-0">
      <div className={`absolute inset-0 bg-sea transition-opacity duration-300 ${rescued ? 'opacity-100' : 'opacity-0'}`} />
      <div className="absolute inset-x-4 top-4 flex flex-wrap items-start justify-end gap-2">
        <label className={`${button} flex items-center gap-2 text-sm`}>
          Đi nhanh
          <select
            value={zone?.id}
            onChange={(event) => {
              const spot = spots.find(({ id }) => id === event.target.value)
              if (spot) requestTravel(spot)
              event.target.blur()                                  // so that the arrow keys walk again
            }}
            className="min-h-11 cursor-pointer bg-transparent font-semibold *:text-ink"
          >
            {spots.map(({ id, name }) => <option key={id} value={id}>{name}</option>)}
          </select>
        </label>
        <button type="button" onClick={onLeave} className={button}>Về màn đầu</button>
      </div>
      <p key={zone?.id} role="status" className="absolute inset-x-0 top-20 animate-zone text-center font-hand text-2xl/[1.8] text-shadow-lg sm:text-3xl/[1.8]">{zone?.name}</p>
      <p className={`absolute inset-x-6 bottom-8 text-center text-shadow-lg transition-opacity duration-700 ${hint ? '' : 'opacity-0'}`}>
        <span className="pointer-coarse:hidden"><b>W A S D</b> đi · <b>Shift</b> chạy · <b>Space</b> nhảy · bấm vào cảnh rồi rê chuột để nhìn quanh, <b>Esc</b> để thả chuột</span>
        <span className="hidden pr-24 pointer-coarse:inline">Kéo bên trái để đi, đẩy hết cỡ để chạy. Kéo bên phải để nhìn quanh.</span>
      </p>
    </div>
  )
}
