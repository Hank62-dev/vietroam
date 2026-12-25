import { Matrix4, PerspectiveCamera } from 'three'
import { beforeAll, describe, expect, it } from 'vitest'
import { shareInView } from '@/entities/landmark'
import { createCharacterWorld, loadPhysics, type CharacterWorld } from '@/entities/physics'
import { judgeShot, type View } from '@/entities/sketch'
import { createWalker } from '@/features/move-player/lib/walker'
import type { Vec3 } from '@/shared/lib/world'
import { BOARDS, JOURNAL, LANDMARKS } from '@/widgets/region-nha-trang/lib/landmarks'
import { SPOTS } from '@/widgets/region-nha-trang/lib/layout'
import { SKETCHES } from '@/widgets/region-nha-trang/lib/sketches'
import { createLand } from '@/widgets/region-nha-trang/lib/world-shape'

let world: CharacterWorld
beforeAll(async () => {
  await loadPhysics()
  world = createCharacterWorld(createLand().shape)
})

const spot = (id: string) => SPOTS.find((other) => other.id === id)!.position

/** Runs straight to a point and returns how far from it the player ends up. */
function walk(from: Vec3, [x, , z]: Vec3) {
  const walker = createWalker(world, from)
  let left = Infinity
  for (let step = 0; step < 60 * 40 && left > 0.4 && !walker.swimming; step++) {
    const dx = x - walker.feet[0], dz = z - walker.feet[2]
    left = Math.hypot(dx, dz)
    walker.step({ x: dx / left, z: dz / left, run: left > 3, jump: false }, 1 / 60)
  }
  return { left, feet: walker.feet }
}

/** Landmarks a picture recognises, in the way photo mode asks. */
function photographed({ position, yaw, pitch, fov }: Omit<View, 'roll'>) {
  const camera = new PerspectiveCamera(fov, 3 / 2, 0.15, 4000)
  camera.position.set(...position)
  camera.rotation.set(-pitch, yaw, 0, 'YXZ')
  camera.updateMatrixWorld()
  const lens = new Matrix4().multiplyMatrices(camera.projectionMatrix, camera.matrixWorldInverse)
  return LANDMARKS.filter(({ bounds }) => shareInView(bounds, lens, position, world.sightDistance) >= 0.3).map(({ id }) => id)
}

describe('sketches of Nha Trang', () => {
  it.each<[string, string, Vec3?]>([['vinh-buoi-som', 'beach'], ['thap-tren-doi', 'temple'], ['nhin-tu-dao', 'island', [252, 4, -861]]])('%s can be reached on foot from %s, and matches there', (id, start, around) => {
    const sketch = SKETCHES.find((other) => other.id === id)!, { left, feet } = walk(around ? walk(spot(start), around).feet : spot(start), sketch.stand)
    expect(left).toBeLessThan(0.5)
    // Lifting the camera at the spot, with the right aim, has to be enough.
    expect(judgeShot({ ...sketch.shot, position: [feet[0], feet[1] + 1.5, feet[2]], roll: 0 }, sketch.shot)).toMatchObject({ match: true })
  })

  it('recognises what the drawings show', () => {
    const shots = Object.fromEntries(SKETCHES.map(({ id, shot }) => [id, photographed(shot)]))
    expect(shots['vinh-buoi-som']).toContain('hon-tre')
    expect(shots['thap-tren-doi']).toContain('thap-ba')
  })
})

describe('landmarks of Nha Trang', () => {
  const look = (from: Vec3, to: Vec3, fov: number) => {
    const eye: Vec3 = [from[0], from[1] + 1.5, from[2]], dx = to[0] - eye[0], dy = to[1] - eye[1], dz = to[2] - eye[2]
    return photographed({ position: eye, yaw: Math.atan2(-dx, -dz), pitch: -Math.atan2(dy, Math.hypot(dx, dz)), fov })
  }
  // One place on foot from which each of them can be photographed.
  it.each<[string, Vec3, number]>([
    ['thap-tram-huong', [-60, 2.7, 16], 60], ['thap-ba', [-330, 2.6, 21], 60], ['cau-xom-bong', [-160, 2.2, 14], 70], ['cap-treo', [230, 2.7, 46], 75],
    ['hon-tre', [0, 2.5, 20], 50], ['vong-quay', [270, 4, -861], 80], ['vien-hai-duong-hoc', [390, 2.7, 44], 75], ['xuong-ca-voi', [390, 2.9, 69], 80],
  ])('%s can be photographed', (id, from, fov) => expect(look(from, LANDMARKS.find((other) => other.id === id)!.bounds.center, fov)).toContain(id))

  it('does not see through the hill or with the back turned', () => {
    expect(look([0, 2.5, 20], [0, 2, 300], 60)).not.toContain('hon-tre')
    expect(look([390, 2.7, 40], [390, 7, 78], 60)).not.toContain('xuong-ca-voi')
  })
})

it('puts every board and the journal where the player can stand next to them', () => {
  for (const { id, position, radius } of [...BOARDS, JOURNAL]) {
    const free = Array.from({ length: 12 }, (_, i) => {
      const angle = (i / 12) * Math.PI * 2, walker = createWalker(world, [position[0] + Math.cos(angle) * 1.5, position[1] + 0.3, position[2] + Math.sin(angle) * 1.5])
      for (let step = 0; step < 60; step++) walker.step({ x: 0, z: 0, run: false, jump: false }, 1 / 60)
      return walker.grounded && Math.abs(walker.feet[1] - position[1]) < 2 && Math.hypot(walker.feet[0] - position[0], walker.feet[2] - position[2]) < radius
    }).filter(Boolean).length
    expect(free, id).toBeGreaterThan(3)
  }
})
