import { useFrame, useThree } from '@react-three/fiber'
import { useEffect } from 'react'
import { Color, Vector3, type DirectionalLight, type FogExp2, type Scene, type WebGLRenderer } from 'three'
import { playerView } from '@/entities/player'
import { useQuality } from '@/entities/settings'
import { dayClock } from '@/entities/time-of-day'
import { gameClock } from '@/shared/lib/game-clock'
import { sunDirection, sunlight } from '@/shared/nature/lib/atmosphere'
import { createDaylight, daylightAt, moonDirection, moonlight } from '@/shared/nature/lib/daylight'
import { poolLights } from './PoolLights'
import { createOcean } from '@/shared/nature/lib/ocean'
import { drawsNow } from '@/shared/lib/pace'
import { hold } from '@/shared/lib/readiness'
import { shadersReady } from '@/shared/lib/shaders'
import { createSkyMap, type SkyMap } from '@/shared/nature/lib/sky-map'
import { loadSurfaces } from '@/shared/nature/lib/surfaces'
import { bayUniforms } from '@/shared/nature/shaders/common'

const AWAY = 140
/** Light of the sun above the air. The sky in shaders/sky-map.ts is painted for the same number. */
const SUN = 20
const SHADOWS = { high: { range: 46, pixels: 2048 }, low: { range: 32, pixels: 1024 } }

const bay: { sun: DirectionalLight | null; fog: FogExp2 | null; sky: SkyMap | null; gl: WebGLRenderer | null; scene: Scene | null; /** How dark it is indoors, 0 to 1. */ darkness: (x: number, z: number) => number; mist: (hour: number) => number } = { sun: null, fog: null, sky: null, gl: null, scene: null, darkness: () => 0, mist: () => 0 }
const now = createDaylight(), moon = new Color()

/** Lights the whole bay for an hour of the day, with sharp shadows around `centre`. */
function lightBay(hour: number, centre: Readonly<Vector3>) {
  const { uSun, uTrueSun, uSunColor, uAmbient, uDay, uNight, uEye } = bayUniforms, { sun, fog } = bay
  daylightAt(hour, now)
  sunDirection(hour, uTrueSun.value)
  sunlight(uTrueSun.value, uSunColor.value).multiplyScalar((SUN * now.eye) / Math.PI)
  if (now.moon > 0) {
    moonDirection(hour, uSun.value)
    uSunColor.value.add(moonlight((now.moon * 0.62) / Math.PI, moon))
  } else uSun.value.copy(uTrueSun.value)
  uAmbient.value.setRGB(now.red, now.green, now.blue)
  uDay.value = now.day
  uNight.value = now.night
  uEye.value = now.eye
  bayUniforms.uMist.value = bay.mist(hour)
  // In the shade of a street the eye opens further than in the open; without this, shade is nearly black.
  if (bay.scene) bay.scene.environmentIntensity = (1 + 0.75 * now.day + 1.3 * now.night) * (1 - 0.9 * bay.darkness(centre.x, centre.z))
  if (sun) {
    // Moving in whole shadow pixels keeps the edges from crawling.
    const texel = (sun.shadow.camera.right * 2) / sun.shadow.mapSize.width * 8, snap = (value: number) => Math.round(value / texel) * texel
    sun.color.copy(uSunColor.value)
    sun.intensity = Math.PI
    sun.target.position.set(snap(centre.x), snap(centre.y), snap(centre.z))
    sun.target.updateMatrixWorld()
    sun.position.copy(uSun.value).multiplyScalar(AWAY).add(sun.target.position)
    sun.updateMatrixWorld()
  }
  // Only for small things without the air of shaders/common.ts.
  fog?.color.copy(uAmbient.value).multiplyScalar(1.15)
}

/** Lights the bay for a drawing made at another hour and place. Returns a function that brings the present back. */
export function lightForDrawing(hour: number, centre: Readonly<Vector3>) {
  const { gl, scene, sky } = bay
  lightBay(hour, centre)
  const lamps = poolLights.map((light) => light?.intensity ?? 0)
  for (const light of poolLights) if (light) light.intensity = 0
  const back = gl && scene && sky?.visit(gl, scene, hour)
  return () => {
    lightBay(dayClock.hour, playerView.position)
    poolLights.forEach((light, i) => { if (light) light.intensity = lamps[i]! })
    if (back) back()
  }
}

export function Daylight({ darkness = bay.darkness, mist = bay.mist }: { darkness?: (x: number, z: number) => number; /** Mist in the valley by the hour. */ mist?: (hour: number) => number }) {
  useEffect(() => { bay.darkness = darkness; bay.mist = mist }, [darkness, mist])
  const quality = useQuality(), { range, pixels } = SHADOWS[quality], gl = useThree((state) => state.gl), scene = useThree((state) => state.scene)
  useEffect(() => { loadSurfaces(quality === 'low' ? 512 : 1024).catch((error: unknown) => console.warn('The surfaces could not be loaded', error)).finally(hold()) }, [quality])
  useEffect(() => {
    const sky = quality === 'low' ? createSkyMap(1024, 320, 2) : createSkyMap(2048, 640, 2), ocean = createOcean(quality === 'low' ? 128 : 256)
    Object.assign(bay, { gl, scene })
    lightBay(dayClock.hour, playerView.position)
    const release = hold()
    let wanted = true
    sky.ask(gl)
    ocean.ask(gl)
    void shadersReady(gl).then(() => {
      if (wanted) {
        sky.update(gl, scene, dayClock.hour, gameClock.elapsed)
        ocean.update(gl)
        bay.sky = sky
        running.ocean = ocean
      }
      release()
    })
    return () => {
      wanted = false
      release()
      bay.sky = running.ocean = null
      sky.dispose()
      ocean.dispose()
    }
  }, [quality, gl, scene])
  useFrame(() => {
    if (!drawsNow()) return
    lightBay(dayClock.hour, playerView.position)
    bay.sky?.update(gl, scene, dayClock.hour, gameClock.elapsed)
    running.ocean?.update(gl)
  }, -20)
  return (
    <>
      <fogExp2 ref={(fog) => { bay.fog = fog }} attach="fog" args={['#c6dbe2', 0.00032]} />
      <directionalLight key={quality} ref={(light) => { bay.sun = light }} castShadow shadow-mapSize={[pixels, pixels]} shadow-normalBias={0.05} shadow-bias={-0.0005} shadow-radius={2}>
        <orthographicCamera attach="shadow-camera" args={[-range, range, range, -range, 1, 320]} />
      </directionalLight>
    </>
  )
}
const running: { ocean: ReturnType<typeof createOcean> | null } = { ocean: null }
