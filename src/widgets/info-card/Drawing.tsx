import type { ReactNode } from 'react'
import type { Figure } from '@/entities/landmark'
import { t } from '@/shared/i18n'
import { Bridge, Chamber, ChamTower, Island, Islet, Jar, Person, Petal, Pylon, Raft, Roosters, Stele, Storey, Step, TurtleTower, Whale } from './shapes'

type Scale = Extract<Figure, { kind: 'scale' }>
const SHAPES: Record<Scale['shape'], () => ReactNode> = { 'cham-tower': ChamTower, whale: Whale, island: Island, bridge: Bridge, pylon: Pylon, roosters: Roosters, 'turtle-tower': TurtleTower }
const COUNTED = { petal: Petal, jar: Jar, islet: Islet, chamber: Chamber, raft: Raft, step: Step, stele: Stele, storey: Storey }
/** Drawn along the paper instead of up. */
const LYING = new Set<Scale['shape']>(['whale', 'bridge'])
const NEIGHBOUR = { person: { shape: Person, metres: 1.7 }, 'cham-tower': { shape: ChamTower, metres: 23 } }
/** Squares across the paper. */
const WIDE = 24

/** The squared paper of a Vietnamese school book: thin lines, and a stronger one every four squares. */
function Paper({ height, children }: { height: number; children: ReactNode }) {
  return (
    <svg viewBox={`0 0 ${WIDE} ${height}`} className="block w-full bg-[#fffdf6]" aria-hidden="true">
      <g fill="none" stroke="#9fb0d8" strokeWidth="0.03">
        <path opacity="0.55" d={[...Array.from({ length: WIDE + 1 }, (_, i) => `M${i} 0V${height}`), ...Array.from({ length: Math.ceil(height) + 1 }, (_, i) => `M0 ${height - i}H${WIDE}`)].join('')} />
        <path strokeWidth="0.06" d={[...Array.from({ length: WIDE / 4 + 1 }, (_, i) => `M${i * 4} 0V${height}`), ...Array.from({ length: Math.ceil(height / 4) + 1 }, (_, i) => `M0 ${height - i * 4}H${WIDE}`)].join('')} />
      </g>
      {children}
    </svg>
  )
}

/** Something drawn as large as it is, next to something everybody knows, with the measure in red pencil. */
function ToScale({ shape, metres, beside, square }: Scale) {
  const Shape = SHAPES[shape], { shape: Neighbour, metres: own } = NEIGHBOUR[beside], size = metres / square, small = own / square, lying = LYING.has(shape)
  const ground = 1.4, high = lying ? Math.max(shape === 'whale' ? 4.4 : 3, small + 1) + 4 : Math.ceil(size) + 2.4, floor = high - ground
  const left = lying ? (WIDE - size) / 2 : 11 - (shape === 'cham-tower' ? 0 : 1), line = 0.09
  const name = t('{0} m', metres), top = floor - (lying ? (shape === 'whale' ? 3.7 : small + 0.55) : size)
  const measure = lying ? `M${left} ${top}H${left + size}M${left} ${top - 0.3}V${top + 0.3}M${left + size} ${top - 0.3}V${top + 0.3}` : `M3.6 ${floor}V${top}M3.2 ${floor}H4M3.2 ${top}H4`
  return (
    <Paper height={high}>
      <path d={`M.6 ${floor}H${WIDE - 0.6}`} className="stroke-ink" strokeWidth={line} />
      <g className="stroke-ink" strokeLinejoin="round" strokeLinecap="round">
        <g transform={`translate(${left} ${floor}) scale(${size} ${-size})`} strokeWidth={line / size}><Shape /></g>
        {/* The whale hangs from the ceiling, so there is room below it. */}
        <g transform={`translate(${shape === 'whale' ? 13.5 : shape === 'bridge' ? 11.9 : beside === 'person' ? 16.5 : shape === 'island' ? 21.8 : 18} ${floor}) scale(${small} ${-small})`} strokeWidth={Math.min(line, small * 0.02) / small}><Neighbour /></g>
      </g>
      <path d={measure} pathLength={1} className="animate-draw fill-none stroke-seal" strokeWidth="0.14" strokeLinecap="round" />
      <text x={lying ? WIDE / 2 : 4.3} y={lying ? top - 0.45 : (floor + top) / 2} textAnchor={lying ? 'middle' : 'start'} className="fill-seal font-hand" fontSize="1.35" stroke="#fffdf6" strokeWidth="0.35" paintOrder="stroke">{name}</text>
    </Paper>
  )
}

function Counted({ shape, count }: Extract<Figure, { kind: 'count' }>) {
  const One = COUNTED[shape], tower = shape === 'petal' || shape === 'storey', few = count <= 4, columns = few ? count : 11, height = tower ? count * 1.7 + 2.6 : few ? 7.4 : Math.ceil(count / columns) * 2.6 + 1.6
  return (
    <Paper height={height}>
      <g className="stroke-ink" strokeLinejoin="round">
        {/* Storeys from the top down, so that each lower one opens in front of the next. */}
        {Array.from({ length: count }, (_, i) => {
          const size = tower ? 2.5 + (count - i) * 0.34 : few ? 4 + i * 0.9 : 1.75, wide = tower ? 1.5 : 1
          const x = tower ? WIDE / 2 - (size * wide) / 2 : few ? 2.6 + i * 6.2 : 1 + (i % columns) * 2.02, y = tower ? 0.5 + (count - 1 - i) * 1.7 + (3.2 - size) * 0.5 : few ? height - 0.6 - size : 0.8 + Math.floor(i / columns) * 2.6
          return <g key={i} transform={`translate(${x} ${y}) scale(${(size * wide) / 10} ${size / 10})`} strokeWidth={0.7 / size}><One /></g>
        }).reverse()}
      </g>
      {tower && Array.from({ length: count }, (_, i) => <text key={i} x="16.2" y={height - 1.55 - i * 1.7} className="fill-seal font-hand" fontSize="0.95">{i + 1}</text>)}
    </Paper>
  )
}

/** The picture on a board. What it says is written below, so it is hidden from screen readers. */
export const Drawing = ({ figure }: { figure: Figure }) => (
  <figure>
    {figure.kind === 'scale' ? <ToScale {...figure} /> : <Counted {...figure} />}
    <figcaption className="mt-2 px-6 text-sm text-pretty sm:px-7">{figure.caption.replace(/\.$/, '')}.{figure.kind === 'scale' && <span className="opacity-70"> {t('Mỗi ô là {0} m.', figure.square)}</span>}</figcaption>
  </figure>
)
