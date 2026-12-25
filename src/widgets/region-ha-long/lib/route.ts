import type { Stop } from '@/features/ride-boat'
import { t } from '@/shared/i18n'
import { JETTY, PIER, VILLAGE, WALK } from './layout'

/** The round trip of the sailing boat: from Ti Tốp to the cave, around Hòn Trống Mái, to the floating village and back. */
export const WAY: [x: number, z: number][] = [
  [31, -23.8], [4, -21], [-34, -6], [-92, 4], [-160, -16], [-212, -52], [-236, -86], [-222, -108], [-196, -111.6], [-168, -110], [-120, -110], [-66, -122], [-8, -134], [44, -130], [84, -156], [96, -206], [98, -256], [114, -290], [144, -294], [161, -268], [152, -228], [138, -196], [135.4, -170], [135.4, -157], [134, -140], [118, -112], [82, -86], [58, -58], [48, -36],
]

/** Where the boat calls, in the order of the trip. */
export const STOPS: Stop[] = [
  { name: t('Bến Ti Tốp'), berth: [31, -23.8], ashore: { position: [PIER.x, PIER.y, PIER.to - 1], yaw: Math.PI } },
  { name: t('Hang Sửng Sốt'), berth: [-196, -111.6], ashore: { position: [JETTY.x, WALK.y - 0.55, JETTY.to - 3], yaw: 0 } },
  { name: t('Làng chài nổi'), berth: [135.4, -157], ashore: { position: [141, VILLAGE.y, VILLAGE.z + 3], yaw: -Math.PI / 2 } },
]
