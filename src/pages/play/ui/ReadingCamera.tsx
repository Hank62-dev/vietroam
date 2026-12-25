import { useFrame } from '@react-three/fiber'
import { useRef } from 'react'
import { Matrix4, PerspectiveCamera, Quaternion, Vector3, type Camera } from 'three'
import type { Landmark } from '@/entities/landmark'
import { useSettings } from '@/entities/settings'
import { gameClock } from '@/shared/lib/game-clock'

type View = NonNullable<Landmark['view']>
const SECONDS = 1.7, UP = new Vector3(0, 1, 0)
/** Rem that the page takes at the right edge of a wide screen, see widgets/info-card. */
const PAGE = 29

const from = new Vector3(), look = new Vector3(), matrix = new Matrix4(), turn = new Quaternion()

function point(camera: Camera, { from: [x, y, z], look: at }: View, share: number, sway: number) {
  // Slowly to and fro around the thing one reads about.
  look.set(...at)
  from.set(x, y, z).sub(look).applyAxisAngle(UP, sway).add(look)
  turn.setFromRotationMatrix(matrix.lookAt(from, look, UP))
  camera.position.lerp(from, share)
  camera.quaternion.slerp(turn, share)
}

/** Moves the picture out from under the page, without turning the camera. */
function makeRoom(camera: Camera, share: number, width: number, height: number) {
  if (!(camera instanceof PerspectiveCamera)) return
  if (share <= 0) { if (camera.view?.enabled) camera.clearViewOffset(); return }
  const wide = width >= 1024, rem = parseFloat(getComputedStyle(document.documentElement).fontSize)
  camera.setViewOffset(width, height, wide ? (share * PAGE * rem) / 2 : 0, wide ? 0 : share * height * 0.26, width, height)
}

/** While a board is read, the camera goes to where its landmark is seen best, and afterwards comes back. Runs after the player has placed it. */
export function ReadingCamera({ view }: { view: View | null }) {
  const progress = useRef(0), shown = useRef<View>(null)
  useFrame(({ camera, size }, delta) => {
    if (view) shown.current = view
    const { calm } = useSettings.getState()
    progress.current = Math.min(Math.max(progress.current + ((view ? 1 : -1.6) * Math.min(delta, 0.05)) / (calm ? 0.01 : SECONDS), 0), 1)
    const t = progress.current, share = t * t * (3 - 2 * t)
    makeRoom(camera, share, size.width, size.height)
    if (share > 0 && shown.current) point(camera, shown.current, share, calm ? 0 : Math.sin(gameClock.elapsed * 0.13) * 0.09)
  }, -45)
  return null
}
