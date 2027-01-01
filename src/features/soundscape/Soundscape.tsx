import { useFrame } from '@react-three/fiber'
import { useEffect, useRef } from 'react'
import { bike, playerView } from '@/entities/player'
import { dayClock } from '@/entities/time-of-day'
import { isWithin, type Hours } from '@/shared/lib/hours'
import { playEffect, whenAudible } from '@/shared/lib/sound'
import type { SoundMap } from '@/shared/lib/world'
import { bayUniforms } from '@/shared/nature/shaders/common'
import { createAmbience } from './ambience'
import { playMusic } from './music'

const DARK: Hours = [18.5, 5.4]
/** Metres between two steps, walking and running. */
const STRIDE = 0.78, LONG_STRIDE = 1.35
const isNight = () => isWithin(dayClock.hour, DARK)

/** What the player hears of the place around, and a little music. */
export function Soundscape({ map, music }: { map: SoundMap; music: boolean }) {
  const ambience = useRef<ReturnType<typeof createAmbience>>(null), walk = useRef({ x: 0, z: 0, since: 0, wait: 0 })
  useEffect(() => whenAudible((desk) => {
    const sounds = ambience.current = createAmbience(desk)
    return () => { ambience.current = null; sounds.stop() }
  }), [])
  useEffect(() => (music ? whenAudible((desk) => playMusic(desk, isNight)) : undefined), [music])

  useFrame((_, delta) => {
    const { position: { x, y, z }, carrier, grounded, riding, swim, gliding, sledding } = playerView, now = walk.current, moved = Math.hypot(x - now.x, z - now.z)
    now.x = x
    now.z = z
    // More than this in one frame is a journey, not a step.
    ambience.current?.drive(riding ? bike.speed : null)
    if (!carrier && !riding && !sledding && !swim && grounded && moved < 1) {
      now.since += moved
      const speed = moved / Math.max(delta, 0.001)
      if (now.since > (speed > 4 ? LONG_STRIDE : STRIDE)) {
        now.since = 0
        playEffect(`step-${map.ground(x, y, z)}`)
      }
    }
    if ((now.wait -= delta) > 0) return
    now.wait = 0.25
    const night = isNight(), sea = map.sea(x, y, z), high = Math.min(Math.max((y - 6) / 40, 0), 1), inside = map.inside(x, y, z) ? 0.25 : 1, rain = bayUniforms.uRain.value
    ambience.current?.set({ sea: sea * inside, wind: (gliding ? 1.25 : sledding ? 0.5 + sledding.speed * 0.07 : 0.18 + high * 0.82) * inside, birds: night ? 0 : (1 - sea * 0.6) * (1 - rain) * inside, crickets: night ? (1 - sea * 0.85) * (1 - high) * (1 - rain) * inside : 0, machine: carrier ? 1 : 0, rain: rain * Math.sqrt(inside) })
    ambience.current?.dance(map.music?.(x, y, z, night) ?? 0)
  })
  return null
}
