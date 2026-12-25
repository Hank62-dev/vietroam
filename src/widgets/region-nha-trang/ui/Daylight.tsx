import { useFrame } from '@react-three/fiber'
import { useRef } from 'react'
import { Color, Vector3, type DirectionalLight, type Fog, type HemisphereLight } from 'three'
import { playerView } from '@/entities/player'
import { useQuality } from '@/entities/settings'
import { dayClock } from '@/entities/time-of-day'
import { createDaylight, daylightAt, lightDirection } from '../lib/daylight'
import { bayUniforms } from '../shaders/common'

const RANGE = 32, TEXEL = (RANGE * 2) / 1024, AWAY = 90

const lamps: { sun: DirectionalLight | null; sky: HemisphereLight | null; fog: Fog | null } = { sun: null, sky: null, fog: null }
const now = createDaylight(), glow = new Color()

// Moving in whole shadow pixels keeps the edges from crawling.
const snap = (value: number) => Math.round(value / TEXEL / 8) * TEXEL * 8

/** Lights the whole bay for an hour of the day, with sharp shadows around `centre`. */
export function lightBay(hour: number, centre: Readonly<Vector3>) {
  const { uSun, uSunColor, uZenith, uHorizon, uCloud, uShade, uDay, uNight } = bayUniforms, { sun, sky, fog } = lamps
  daylightAt(hour, now)
  lightDirection(hour, uSun.value)
  uSunColor.value.copy(glow.copy(now.sun).multiplyScalar(Math.min(now.power / 2.4, 1)))
  uZenith.value.copy(now.zenith)
  uHorizon.value.copy(now.horizon)
  uCloud.value.copy(now.cloud)
  uShade.value.copy(now.shade)
  uDay.value = now.day
  uNight.value = now.night
  if (sun) {
    sun.color.copy(now.sun)
    sun.intensity = now.power
    sun.target.position.set(snap(centre.x), snap(centre.y), snap(centre.z))
    sun.target.updateMatrixWorld()
    sun.position.copy(uSun.value).multiplyScalar(AWAY).add(sun.target.position)
    sun.updateMatrixWorld()
  }
  if (sky) {
    sky.color.copy(now.sky)
    sky.groundColor.copy(now.ground)
    sky.intensity = now.fill
  }
  fog?.color.copy(now.haze)
}

/** Lights the bay for a drawing made at another hour and place. Returns a function that brings the present back. */
export function lightForDrawing(hour: number, centre: Readonly<Vector3>) {
  lightBay(hour, centre)
  return () => lightBay(dayClock.hour, playerView.position)
}

export function Daylight() {
  const sun = useRef<DirectionalLight>(null), shadows = useQuality() === 'high'
  useFrame(() => lightBay(dayClock.hour, playerView.position), -20)
  return (
    <>
      <fog ref={(fog) => { lamps.fog = fog }} attach="fog" args={['#c6dbe2', 250, 2600]} />
      <hemisphereLight ref={(light) => { lamps.sky = light }} />
      <directionalLight ref={(light) => { sun.current = lamps.sun = light }} castShadow={shadows} shadow-mapSize={[1024, 1024]} shadow-normalBias={0.06} shadow-bias={-0.0006}>
        <orthographicCamera attach="shadow-camera" args={[-RANGE, RANGE, RANGE, -RANGE, 1, 200]} />
      </directionalLight>
    </>
  )
}
