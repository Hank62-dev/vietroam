import { DoubleSide, Mesh, MeshBasicMaterial, Raycaster, Vector3 } from 'three'
import { beforeAll, describe, expect, it } from 'vitest'
import { createCharacterWorld, loadPhysics, type CharacterWorld } from '@/entities/physics'
import { createWalker, type Walker } from '@/features/move-player/lib/walker'
import { createVoyage, paceAt, TOP_SPEED } from '@/features/ride-boat/voyage'
import { CAVE, insideCave, MOUTHS, SECTIONS } from '@/widgets/region-ha-long/lib/cave'
import { STANDERS } from '@/widgets/region-ha-long/lib/crowd'
import { courseOf, FLEET } from '@/widgets/region-ha-long/lib/fleet'
import { NEAR } from '@/widgets/region-ha-long/lib/islands'
import { CAVE_STAIRS, JETTY, ROOSTERS, SPOTS, VILLAGE, WALK } from '@/widgets/region-ha-long/lib/layout'
import { PEOPLE } from '@/widgets/region-ha-long/lib/people'
import { haLongData } from '@/widgets/region-ha-long/lib/region'
import { STOPS, WAY } from '@/widgets/region-ha-long/lib/route'
import { CLIMB, PEAK } from '@/widgets/region-ha-long/lib/terrain'
import { createLand } from '@/widgets/region-ha-long/lib/world-shape'
import { caveShell } from '@/widgets/region-ha-long/models/cave'
import { karst } from '@/shared/nature/models/karst'
import { pavedShape } from '@/widgets/region-ha-long/lib/paved'
import { SCENERY } from '@/widgets/region-ha-long/lib/scenery'
import { hangingBenches, sinkings } from './firm-ground'

let world: CharacterWorld
beforeAll(async () => {
  await loadPhysics()
  world = createCharacterWorld(createLand().shape)
}, 60_000)

const at = (id: string) => SPOTS.find((spot) => spot.id === id)!.position
/** Runs in a straight line to each point in turn, like a player who knows the way. */
function follow(walker: Walker, route: [string, number, number][]) {
  for (const [name, x, z] of route) {
    const distance = Math.hypot(x - walker.feet[0], z - walker.feet[2]), limit = (distance / 5.5) * 1.8 + 3
    let time = 0
    for (; time < limit; time += 1 / 60) {
      const dx = x - walker.feet[0], dz = z - walker.feet[2], left = Math.hypot(dx, dz)
      if (left < 0.7) break
      walker.step({ x: dx / left, z: dz / left, run: true, jump: false }, 1 / 60)
      if (walker.swimming) throw new Error(`Fell into the water on the way to ${name}, at ${walker.feet.map((v) => v.toFixed(1))}`)
    }
    if (time >= limit) throw new Error(`Stuck on the way to ${name}, at ${walker.feet.map((v) => v.toFixed(1))}`)
  }
}
const settle = (position: [number, number, number]) => { const walker = createWalker(world, position); for (let i = 0; i < 90; i++) walker.step({ x: 0, z: 0, run: false, jump: false }, 1 / 60); return walker }

describe('Hạ Long on foot', () => {
  it.each([...SPOTS.map(({ name, position }) => [name, position] as const), ...STOPS.map(({ name, ashore }) => [`the landing of ${name}`, ashore.position] as const), ...haLongData.sketches.map(({ title, stand }) => [title, stand] as const)])('stands firmly at %s', (_, position) => {
    const walker = settle([...position])
    expect(walker.grounded).toBe(true)
    expect(Math.abs(walker.feet[1] - position[1])).toBeLessThan(0.5)
  })

  it('leads from the beach up all the steps to the summit and its terrace', () => {
    const walker = createWalker(world, at('ti-top'))
    follow(walker, CLIMB.map(([x, , z], i): [string, number, number] => [`corner ${i}`, x, z]))
    expect(walker.feet[1]).toBeCloseTo(PEAK.y, 0)
    follow(walker, [['terrace', -7, 73], ['end of the terrace', -13, 72]])
    follow(walker, [['pavilion', 0, 85]])
  })

  it('stands its benches on the ground', () => expect(hangingBenches(world, haLongData.benches)).toEqual([]))

  it('leads from the beach to the end of the pier', () => follow(createWalker(world, at('ti-top')), [['gate', 31, 15], ['boat', 31, -18]]))

  it('leads from the jetty through the whole cave, and back along the cliff', () => {
    const walker = createWalker(world, [JETTY.x, WALK.y - 0.5, JETTY.to - 3]), [first, second] = CAVE_STAIRS
    follow(walker, [['walk', JETTY.x, WALK.z], ['foot of the stairs', -114.6, WALK.z], ['stairs', first!.from[0], first!.from[2]], ['mouth', first!.to[0] - 3, first!.to[2]]])
    follow(walker, Array.from({ length: SECTIONS / 5 + 1 }, (_, i) => { const { at: [x, , z] } = CAVE[i * 5]!; return [`section ${i * 5}`, x, z] }))
    expect(walker.feet[1]).toBeGreaterThan(9)
    follow(walker, [['second mouth', second!.to[0] - 3, second!.to[2]], ['down', second!.from[0] + 1.5, second!.from[2]], ['walk again', -229, WALK.z], ['jetty', JETTY.x, WALK.z]])
  })

  it('leads over the planks to every house of the village', () => {
    const { x, z } = VILLAGE
    follow(createWalker(world, [139.5, VILLAGE.y, z + 3]), [['eating house', x - 6, z + 2], ['east side', x + 9, z - 1], ['plank', x + 15, z - 1], ['second raft', x + 21, z + 2.6], ['plank', x + 25.6, z + 1], ['third', x + 33.2, z + 1], ['its porch', x + 38, z + 5.8], ['back', x + 33.2, z + 5], ['fourth', x + 33.2, z - 10.5]])
    follow(createWalker(world, [x + 1, VILLAGE.y, z - 1]), [['north', x + 1, z - 6], ['far raft', x + 1, z - 16.2], ['edge', x - 3.8, z - 18.9], ['jade house', x - 11.6, z - 18], ['its porch', x - 11.6, z - 13.4], ['corner', x - 20.4, z - 13.4], ['back', x - 20.4, z - 21]])
  })

  it('keeps everyone who stands around on solid ground', () => {
    for (const { at: place } of [...STANDERS, ...PEOPLE.map(({ position }) => ({ at: position }))]) expect(Math.abs(settle([place[0], place[1] + 0.3, place[2]]).feet[1] - place[1]), place.join()).toBeLessThan(0.45)
  }, 60_000)
})

describe('the sailing boat', () => {
  const voyage = createVoyage(WAY, STOPS.map(({ berth }) => berth)), pose = { x: 0, z: 0, yaw: 0 }

  it('calls at the stops in their order, right at the berths', () => {
    expect([...voyage.stops].sort((a, b) => a - b)).toEqual(voyage.stops)
    for (const [i, along] of voyage.stops.entries()) { voyage.pose(along, pose); expect(Math.hypot(pose.x - STOPS[i]!.berth[0], pose.z - STOPS[i]!.berth[1])).toBeLessThan(1.6) }
  })

  it('touches neither stone nor the boats at anchor', () => {
    const stones = NEAR.map(({ towers }) => karst(towers, 'far').getAttribute('position')).flatMap((points) => Array.from({ length: points.count }, (_, i) => [points.getX(i), points.getY(i), points.getZ(i)] as const).filter(([, y]) => y > -2 && y < 14))
    for (let along = 0; along < voyage.length; along += 4) {
      voyage.pose(along, pose)
      const { x, z } = pose
      expect(Math.min(...stones.map(([sx, , sz]) => Math.hypot(sx - x, sz - z))), `stone at ${x.toFixed()}, ${z.toFixed()}`).toBeGreaterThan(9)
      expect(Math.hypot(x - ROOSTERS[0], z - ROOSTERS[2]), 'Trống Mái').toBeGreaterThan(18)
      for (const vessel of FLEET) for (let time = 0; time < (vessel.round ? 400 : 1); time += 7) { const boat = courseOf(vessel, time); expect(Math.hypot(boat.x - x, boat.z - z), `${vessel.kind} at ${boat.x.toFixed()}, ${boat.z.toFixed()}`).toBeGreaterThan(vessel.half[0] + 3) }
    }
  })

  it('sets off gently and comes to rest at the berth', () => {
    let left = 200, speed = 0, time = 0
    while (left > 0.4 && time < 120) { speed = paceAt(speed, left, 1 / 60); left -= speed / 60; time += 1 / 60; expect(speed).toBeLessThanOrEqual(TOP_SPEED) }
    expect(speed).toBeLessThan(1.2)
    expect(time).toBeGreaterThan(200 / TOP_SPEED)
    expect(time).toBeLessThan(50)
  })
})

describe('Hạ Long', () => {
  it('knows where the cave is', () => {
    for (const { at: [x, y, z] } of CAVE) expect(insideCave(x, y + 1.6, z)).toBeGreaterThan(1)
    expect(insideCave(-200, 40, -190)).toBeLessThan(0)
    expect(insideCave(0, 3, 20)).toBeLessThan(0)
  })
  it('hides the cave in the rock, except at its mouths', () => {
    const rocks = NEAR.find(({ hollow }) => hollow)!.towers.map((tower) => ({ tower, mesh: new Mesh(karst([tower], 'far'), new MeshBasicMaterial({ side: DoubleSide })) })), ray = new Raycaster(), way = new Vector3(0.9, 0.05, 0.43).normalize()
    const covered = (point: Vector3) => rocks.some(({ tower, mesh }) => { ray.set(point, way); return Math.hypot(point.x - tower.x, point.z - tower.z) < tower.r * 1.8 && ray.intersectObject(mesh).length % 2 === 1 })
    const shell = caveShell().getAttribute('position'), across = shell.count / CAVE.length, open: number[][] = []
    for (let i = 0; i < CAVE.length; i += 2) for (let j = 20; j < across; j += 4) {
      const point = new Vector3().fromBufferAttribute(shell, i * across + j)
      if (MOUTHS.every(({ at: [x, , z] }) => Math.hypot(point.x - x, point.z - z) > 9) && !covered(point)) open.push(point.toArray().map(Math.round))
    }
    expect(open).toEqual([])
  })

  it('gives help far out, and leaves swimmers near the islands alone', () => {
    expect(haLongData.lost(0, -1, 400)).toBe(true)
    for (const [x, z] of [[20, 0], [100, -160], [-196, -105], [100, -262]] as const) expect(haLongData.lost(x, -1, z), `${x}, ${z}`).toBe(false)
  })
})

it('carries the feet on every floor that one sees', () => expect(sinkings(createCharacterWorld(pavedShape), pavedShape, SCENERY, SPOTS.map(({ position }) => position))).toEqual([]), 60_000)
