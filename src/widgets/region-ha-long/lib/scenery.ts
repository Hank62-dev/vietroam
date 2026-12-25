import { box, rod } from '@/shared/lib/mesh-kit'
import type { Block } from '@/shared/lib/world'
import { part, type Part } from '@/shared/nature/lib/parts'
import { bench, parasols, stall } from '@/shared/nature/models/beach'
import { table } from '@/shared/nature/models/meal'
import { caveWay } from '../models/cave'
import { boards, cliffWalk, climb, gangway, pavilion, pier, terrace } from '../models/places'
import { village, villageFar } from '../models/village'
import { BENCHES, BLOCKS, JETTY, PAVILION, STALL, WALK } from './layout'
import { TABLES } from './tables'
import { groundHeight } from './terrain'

const draw = ({ shape, position: [x, y, z], size: [w, h, d], color, rotation, surface }: Block) =>
  shape === 'box' ? box(w, h, d, color, { at: [x, y + h / 2, z], turn: rotation, surface }) : rod(w / 2, w / 2, h, color, { at: [x, y + h / 2, z], turn: rotation, surface }, 28)
/** Blocks that are drawn as they are, in one stretch of the bay. */
const plain = (from: number, to: number) => BLOCKS.filter(({ hidden, position }) => !hidden && position[0] >= from && position[0] < to).map(draw)

/** Everything built by people, in parts that the camera can skip one by one. */
export const SCENERY: Part[] = [
  part('ti top', false, 330, () => [...plain(-60, 100), ...bench(BENCHES[0]!), ...bench(BENCHES[1]!)]),
  part('pier', false, 300, pier), part('climb', false, 170, climb),
  part('summit', false, 420, () => [...pavilion(), ...terrace(), ...bench(BENCHES[2]!), ...bench(BENCHES[3]!)], () => [box(6.4, 3.6, 6.4, '#7d3a2c', { at: [PAVILION[0], PAVILION[1] + 1.9, PAVILION[2]] }), box(9, 1.4, 9, '#a5553f', { at: [PAVILION[0], PAVILION[1] + 4.4, PAVILION[2]] })]),
  part('beach', true, 220, () => [...stall(STALL, '#2e7d6b', 'fruit'), ...parasols([[-21, 16], [-14, 19.4], [-6.6, 20.6], [1.4, 20.8], [17, 17.6]].map(([x, z]) => [x!, groundHeight(x!, z!), z!]))]),
  part('cliff walk', true, 330, () => [...plain(-300, -60), ...cliffWalk(), ...[-1.75, 1.75].map((side) => rod(0.09, 0.1, 3.4, '#6f4f36', { at: [JETTY.x + side, WALK.y + 1.7, JETTY.from + 1.2] }, 8)), box(4.3, 0.76, 0.08, '#5a3a2c', { at: [JETTY.x, WALK.y + 2.75, JETTY.from + 1.2], surface: 'planks' })]),
  part('cave way', true, 90, caveWay),
  part('village', false, 300, () => [...plain(100, 300), ...village(), ...gangway(), ...TABLES.flatMap(({ at }) => table(at))], villageFar),
  part('boards', true, 90, boards),
]
