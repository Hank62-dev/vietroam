import { BufferAttribute, BufferGeometry, CatmullRomCurve3, Color, TubeGeometry, Vector3 } from 'three'
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js'
import { SURFACE } from '@/shared/lib/mesh-kit'

const TOP = new Vector3(1.5, 7.6, 0)

/** Colours along the part, and for fronds how far each point swings in the wind. */
function paint(geometry: BufferGeometry, from: string, to: string, share: (i: number) => number, sway = false) {
  const a = new Color(from), b = new Color(to), mixed = new Color(), count = geometry.getAttribute('position').count
  const colors = new Float32Array(count * 3), surface = new Float32Array(count * 3)
  for (let i = 0; i < count; i++) {
    mixed.lerpColors(a, b, share(i)).toArray(colors, i * 3)
    if (sway) surface.set([SURFACE.leaves, 0, share(i) * 1.7], i * 3)
  }
  geometry.setAttribute('color', new BufferAttribute(colors, 3))
  geometry.setAttribute('surface', new BufferAttribute(surface, 3))
  geometry.deleteAttribute('uv')
  return geometry
}

function trunk() {
  const curve = new CatmullRomCurve3([new Vector3(0, 0, 0), new Vector3(0.25, 2.4, 0), new Vector3(0.75, 5.1, 0), TOP])
  const geometry = new TubeGeometry(curve, 8, 0.17, 6)
  return paint(geometry, '#6f5a45', '#a08a6c', (i) => Math.floor(i / 7) / 8)
}

/** One frond: a folded strip that rises from the crown and droops at the tip. */
function frond(turn: number, droop: number) {
  const SEGMENTS = 7, positions: number[] = [], index: number[] = []
  for (let i = 0; i <= SEGMENTS; i++) {
    const t = i / SEGMENTS, out = 3.5 * t, y = 1.1 * t - droop * t * t, half = 0.62 * Math.sin(Math.PI * Math.min(1, 0.12 + t * 0.88))
    for (const [side, drop] of [[-half, -half * 0.55], [0, 0], [half, -half * 0.55]] as const) {
      positions.push(TOP.x + Math.cos(turn) * out - Math.sin(turn) * side, TOP.y + y + drop, TOP.z + Math.sin(turn) * out + Math.cos(turn) * side)
    }
    if (i === SEGMENTS) continue
    const a = i * 3
    index.push(a, a + 1, a + 3, a + 1, a + 4, a + 3, a + 1, a + 2, a + 4, a + 2, a + 5, a + 4)
  }
  const geometry = new BufferGeometry()
  geometry.setAttribute('position', new BufferAttribute(new Float32Array(positions), 3))
  geometry.setAttribute('uv', new BufferAttribute(new Float32Array((positions.length / 3) * 2), 2))
  geometry.setIndex(index)
  geometry.computeVertexNormals()
  return paint(geometry, '#2f6b2c', '#8fb443', (i) => Math.floor(i / 3) / SEGMENTS, true)
}

export function createPalmGeometry(): BufferGeometry {
  const fronds = Array.from({ length: 11 }, (_, i) => frond((i / 11) * Math.PI * 2 + (i % 3) * 0.17, 2.1 + (i % 4) * 0.55))
  const merged = mergeGeometries([trunk(), ...fronds])
  if (!merged) throw new Error('Palm parts do not share the same attributes')
  return merged
}
