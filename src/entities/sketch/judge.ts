import { t } from '@/shared/i18n'
import { isWithin, partOfDay, type Hours } from '@/shared/lib/hours'
import type { Vec3 } from '@/shared/lib/world'

/** A camera pose. Yaw 0 looks out to sea; a positive pitch looks down; all angles but `fov` are in radians. */
export interface View { position: Vec3; yaw: number; pitch: number; roll: number; fov: number }

export interface Verdict { match: boolean; hint: string; /** Everything fits but the light: one only has to wait. */ early?: true }

const DEGREE = Math.PI / 180
const TOLERANCE = { ground: 2.2, height: 1.2, zoom: 0.13, roll: 6 * DEGREE }
/** Allowed turn as a share of the field of view: a narrow picture has to be aimed more exactly. */
const AIM = 0.13

const turn = (from: number, to: number) => Math.atan2(Math.sin(to - from), Math.cos(to - from))

/** Compares a picture with the drawing, and says in words what to change first. */
export function judgeShot(view: View, shot: Omit<View, 'roll'>): Verdict {
  const miss = (hint: string): Verdict => ({ match: false, hint })
  const right = turn(shot.yaw, view.yaw), down = shot.pitch - view.pitch, aim = shot.fov * AIM * DEGREE

  // Looking somewhere else entirely: steps to the left or right would make no sense yet.
  if (Math.abs(right) > 50 * DEGREE) return miss(right > 0 ? t('Quay máy sang phải') : t('Quay máy sang trái'))

  const dx = shot.position[0] - view.position[0], dy = shot.position[1] - view.position[1], dz = shot.position[2] - view.position[2]
  if (Math.hypot(dx, dz) > TOLERANCE.ground) {
    const ahead = -Math.sin(shot.yaw) * dx - Math.cos(shot.yaw) * dz, aside = Math.cos(shot.yaw) * dx - Math.sin(shot.yaw) * dz
    if (Math.abs(ahead) > Math.abs(aside)) return miss(ahead > 0 ? t('Tiến lên một chút') : t('Lùi lại một chút'))
    return miss(aside > 0 ? t('Bước sang phải một chút') : t('Bước sang trái một chút'))
  }
  if (Math.abs(dy) > TOLERANCE.height) return miss(dy > 0 ? t('Đưa máy lên cao hơn') : t('Hạ máy thấp xuống'))
  if (Math.abs(right) > aim) return miss(right > 0 ? t('Quay máy sang phải') : t('Quay máy sang trái'))
  if (Math.abs(down) > aim) return miss(down > 0 ? t('Chúc máy xuống') : t('Ngước máy lên'))
  const zoom = Math.log(view.fov / shot.fov)
  if (Math.abs(zoom) > TOLERANCE.zoom) return miss(zoom > 0 ? t('Zoom vào gần hơn') : t('Zoom ra rộng hơn'))
  if (Math.abs(view.roll) > TOLERANCE.roll) return miss(t('Giữ máy cho thẳng'))
  return { match: true, hint: t('Khớp rồi, bấm máy thôi!') }
}

/** As judgeShot, and the light has to be right too. */
export function judgeSketch(view: View, { shot, hours, drawnAt }: { shot: Omit<View, 'roll'>; hours: Hours; drawnAt: number }, hour: number): Verdict {
  const verdict = judgeShot(view, shot)
  if (!verdict.match || isWithin(hour, hours)) return verdict
  return { match: false, early: true, hint: t('Đúng chỗ rồi, nhưng ông vẽ lúc {0}. Ngồi đợi ánh sáng ấy về nhé', partOfDay(drawnAt).toLowerCase()) }
}
