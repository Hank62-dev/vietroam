import type { Interactable } from '@/entities/interactable'
import type { CharacterWorld } from '@/entities/physics'
import { PLAYER } from '@/shared/config/player'
import type { Link, Terrain } from '@/shared/lib/route'
import type { Vec3 } from '@/shared/lib/world'

/** What finding the way needs to know of a destination. */
export interface Place {
  targets: readonly Interactable[]
  lost: (x: number, y: number, z: number) => boolean
  isLand: (x: number, z: number) => boolean
  boat?: { stops: readonly { name: string }[] }
  cable?: { platforms: readonly { name: string }[] }
}

/** Nobody walks on the bottom of the sea: from here on one swims. */
const AFLOAT = -PLAYER.floatDepth

/** A crack in the ground is no abyss: feet are wider than a ray. */
const FEET = [[0, 0], [0.3, 0], [-0.3, 0], [0, 0.3], [0, -0.3]] as const

/** Streets are easier than grass, and swimming is for those who have no other choice. */
export function terrainOf({ lost }: Pick<Place, 'lost'>, world: CharacterWorld): Terrain {
  return {
    floor(x, y, z, reach) {
      let floor: number | null = null
      for (const [dx, dz] of FEET) if ((floor = world.floor(x + dx, y, z + dz, reach)) !== null) break
      if (floor === null && y < 2.5) floor = world.floor(x, y, z, 60)
      return floor === null ? null : floor < AFLOAT && floor > -40 ? AFLOAT : floor
    },
    passable: (from, to) => world.passable(from, to),
    effort(x, y, z) {
      if (lost(x, y, z) || world.atEdge(x, z)) return Infinity
      if (y <= -PLAYER.swimDepth) return 7
      if (y < -0.1) return 2.5
      return world.lift([x, y, z]) > 0.004 ? 1 : 1.22
    },
  }
}

/** Boats call at every stop in turn, so each leads to all the others. */
export function linksOf({ targets, boat, cable }: Place): Link[] {
  const at = (find: (target: Interactable) => boolean): Vec3 | undefined => targets.find(find)?.position
  const all = (names: readonly { name: string }[] | undefined, kind: string, where: (i: number) => Vec3 | undefined) => (names ?? []).flatMap((_, i) => names!.flatMap(({ name }, k): Link[] => {
    const from = where(i), to = where(k)
    return i === k || !from || !to ? [] : [{ id: `${kind}-${i}-${k}`, name, from, to }]
  }))
  return [
    ...all(boat?.stops, 'boat', (i) => at(({ action }) => action.type === 'sail' && action.stop === i)),
    ...all(cable?.platforms, 'cable', (i) => at(({ action }) => action.type === 'board' && action.station === i)),
  ]
}
