import { useFrame } from '@react-three/fiber'
import { useEffect, useRef } from 'react'
import { openCover, usePainted, world, type Cover } from '@/entities/paint'
import { playerView } from '@/entities/player'
import { updateProgress, useProgress } from '@/entities/progress'
import { useSession } from '@/entities/session'
import { useSettings } from '@/entities/settings'
import { gameClock } from '@/shared/lib/game-clock'
import { useArrival } from '../arrival'
import { deeds, NEAR_FEET, tellPage, tellPainted } from '../paint'
import { region } from '../region'

const { id, shape: { edge }, isLand } = region()
/** Metres between two dabs of the brush, and seconds between two looks at the whole page. */
const STRIDE = 5, PAUSE = 2

/** Colour follows the player: a little around the feet, and far more from everything that is done for the place and its people. */
export function Painter() {
  const cover = useRef<Cover>(null), known = useRef(new Set<string>()), last = useRef({ x: Infinity, z: Infinity }), since = useRef(0), living = useSettings((state) => state.living)
  useEffect(() => {
    if (!edge) return
    const { save } = useProgress.getState(), page = openCover(edge, save.painted[id])
    for (const deed of deeds(save)) { known.current.add(deed.id); page.paint(deed.x, deed.z, deed.radius, deed.radius) }
    page.step(0)
    cover.current = page
    usePainted.setState({ percent: Math.floor(page.share(isLand) * 100) })
    return () => { cover.current = world.cover = null; world.wanted = 0 }
  }, [])
  const shown = useSession(({ mode }) => mode === 'arriving'), drained = useArrival((state) => state.drained), drawn = !!edge && living && (!shown || drained)
  useEffect(() => { world.wanted = drawn ? 1 : 0 }, [drawn])
  // A world that is half a drawing needs a word of explanation at every new place.
  const walking = useSession(({ mode }) => mode === 'walk'), told = useRef(false)
  useEffect(() => {
    if (!drawn || !walking || told.current || Object.keys(useProgress.getState().save.colours).includes(id)) return
    const soon = setTimeout(() => { told.current = true; tellPage() }, 2500)
    return () => clearTimeout(soon)
  }, [drawn, walking])

  useFrame((_, delta) => {
    const page = cover.current, { mode } = useSession.getState()
    if (!page || mode === 'arriving' || mode === 'journal') return
    const { x, z } = playerView.position, { gliding } = playerView, first = last.current.x === Infinity
    if ((playerView.safe || gliding || playerView.sledding) && Math.hypot(x - last.current.x, z - last.current.z) > STRIDE) {
      // Whoever flies over the page wets it as far as the eye can see.
      const wide = NEAR_FEET + (gliding?.high ?? 0) * 1.3
      page.paint(x, z, wide, first ? 0 : wide - (gliding ? 34 : 14))
      last.current = { x, z }
    }
    const { save } = useProgress.getState()
    for (const deed of deeds(save)) if (!known.current.has(deed.id)) { known.current.add(deed.id); page.paint(deed.x, deed.z, deed.radius, 4) }
    if (page.step(Math.min(delta, 0.1))) world.texture.needsUpdate = true
    if (gameClock.elapsed - since.current < PAUSE) return
    since.current = gameClock.elapsed
    const percent = Math.floor(page.share(isLand) * 100), kept = page.keep()
    if (percent !== usePainted.getState().percent) usePainted.setState({ percent })
    if (kept !== save.painted[id] || percent !== save.colours[id]) updateProgress(({ painted, colours }) => ({ painted: { ...painted, [id]: kept }, colours: { ...colours, [id]: percent } }))
    if (percent >= 96 && !save.wonderIds.includes(id)) tellPainted()
  })
  return null
}
