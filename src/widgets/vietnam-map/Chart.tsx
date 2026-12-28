import { useEffect, useRef, useState, type PointerEvent } from 'react'
import { carried } from '@/entities/parcel'
import { DESTINATIONS } from '@/shared/config/destinations'
import { t } from '@/shared/i18n'
import { clamp } from '@/shared/lib/math'
import { playEffect } from '@/shared/lib/sound'
import relief from './assets/relief.webp'
import { Badge } from './Badge'
import { BADGES, HEIGHT, project, SCALE, through, WEST, WIDTH } from './outline'
import { shareOf, wholeShare, type Coloured } from './share'

/** Islands far out at sea get their colours from the place they belong to. */
const ARCHIPELAGOS: [id: string, x: number, y: number, radius: number][] = [['da-nang', 380, 258, 66], ['nha-trang', 448, 532, 96]]

/** The land as a pencil drawing, with colour spreading from every place that has been walked. */
function Relief({ save }: { save: Coloured }) {
  const whole = wholeShare(save), sheet = { href: relief, width: WIDTH, height: HEIGHT, preserveAspectRatio: 'none' }
  const spots = [...DESTINATIONS.map(({ id, at }) => ({ id, at: project(at), radius: 26 + 74 * Math.sqrt(shareOf(save, id)) })), ...ARCHIPELAGOS.map(([id, x, y, radius]) => ({ id, at: [x, y], radius: radius * (0.4 + 0.6 * Math.sqrt(shareOf(save, id))) }))].filter(({ id }) => shareOf(save, id) > 0)
  if (whole === 1) return <image {...sheet} />
  return (
    <>
      <defs>
        <filter id="map-pencil" x="0" y="0" width="100%" height="100%"><feColorMatrix values=".24 .44 .14 0 .34 .23 .43 .14 0 .31 .2 .38 .13 0 .24 0 0 0 1 0" /></filter>
        <radialGradient id="map-wash"><stop offset={0.45} stopColor="#fff" /><stop offset={0.8} stopColor="#fff" stopOpacity={0.55} /><stop offset={1} stopColor="#fff" stopOpacity={0} /></radialGradient>
        <mask id="map-colours" maskUnits="userSpaceOnUse" x={0} y={0} width={WIDTH} height={HEIGHT}><rect width={WIDTH} height={HEIGHT} fill="#fff" fillOpacity={whole * whole} />{spots.map(({ at: [x, y], radius }, i) => <circle key={i} cx={x} cy={y} r={radius} fill="url(#map-wash)" />)}</mask>
      </defs>
      <image {...sheet} filter="url(#map-pencil)" />
      {spots.length > 0 && <image {...sheet} mask="url(#map-colours)" />}
    </>
  )
}

/** The golden seal: a tower over two waves in a double ring. */
function Seal({ fresh }: { fresh: boolean }) {
  useEffect(() => { if (fresh) playEffect('stamp') }, [fresh])
  return (
    <g className={fresh ? 'origin-center animate-stamp [transform-box:fill-box]' : undefined} fill="none" stroke="#b3261e" strokeWidth={2.4} strokeLinejoin="round" strokeLinecap="round">
      <circle r={27} fill="#e9b949" fillOpacity={0.94} />
      <circle r={22.5} strokeWidth={1.2} />
      <path d="M-8 6V-4l3-1v-5l3-1v-4l2-4 2 4v4l3 1v5l3 1V6zM-2 6V0a2 2 0 0 1 4 0v6" strokeWidth={1.8} />
      <path d="M-16 11q4-4 8 0t8 0 8 0 8 0M-11 16q3-3 6 0t6 0 6 0 5-1" strokeWidth={1.6} />
    </g>
  )
}

const HALO = { stroke: '#f7efdc', strokeWidth: 3.4, strokeLinejoin: 'round', paintOrder: 'stroke' } as const
const PLACE = 'text-[13px] max-sm:text-[18px] [@media(max-height:34rem)]:text-[17px]', SMALL = 'text-[10.5px] max-sm:text-[14px] [@media(max-height:34rem)]:text-[14px]'

/** A small parcel tied with red string: somebody is waiting for it here. */
const Gift = () => (
  <g transform="translate(-23 -17) scale(1.25)" stroke="#12343a" strokeWidth={0.9} strokeLinejoin="round">
    <path d="M-8 -5.5H8V7H-8Z" fill="#e8c27a" /><path d="M-1.4 -5.5H1.4V7H-1.4ZM-8 -.8H8V1.6H-8Z" fill="#b3261e" stroke="none" /><path d="M0 -5.5C-7 -12.5 -9 -5.5 0 -5.5C9 -5.5 7 -12.5 0 -5.5Z" fill="none" stroke="#b3261e" strokeWidth={1.7} />
  </g>
)

/** The frame of an old chart: a scale of light and dark degrees on all four sides. */
function Frame() {
  const inner = 7, bars: { x: number; y: number; w: number; h: number }[] = []
  for (let east = 102; east < 116; east += 2) { const [x] = project([east, 0]), w = SCALE * 0.96; bars.push({ x, y: 2, w, h: inner - 3 }, { x, y: HEIGHT - inner + 1, w, h: inner - 3 }) }
  for (let north = 23; north > 6.6; north -= 2) { const [, y] = project([0, north]); bars.push({ x: 2, y, w: inner - 3, h: SCALE }, { x: WIDTH - inner + 1, y, w: inner - 3, h: SCALE }) }
  return (
    <g>
      <path d={`M0 0H${WIDTH}V${HEIGHT}H0ZM${inner} ${inner}V${HEIGHT - inner}H${WIDTH - inner}V${inner}Z`} fill="#f7efdc" fillRule="evenodd" />
      {bars.map(({ x, y, w, h }) => <rect key={`${x} ${y}`} x={x} y={y} width={w} height={h} fill="#12343a" />)}
      <rect x={inner} y={inner} width={WIDTH - 2 * inner} height={HEIGHT - 2 * inner} fill="none" stroke="#12343a" strokeWidth={1} />
      <rect x={1.5} y={1.5} width={WIDTH - 3} height={HEIGHT - 3} fill="none" stroke="#12343a" strokeWidth={0.8} />
    </g>
  )
}

function Graticule() {
  const lines: string[] = [], [left] = project([WEST, 0])
  for (const east of [104, 108, 112]) { const [x] = project([east, 0]); lines.push(`M${x} 0V${HEIGHT}`) }
  for (const north of [8, 12, 16, 20]) { const [, y] = project([0, north]); lines.push(`M${left} ${y}H${WIDTH}`) }
  return (
    <g>
      <path d={lines.join('')} stroke="#0e3a44" strokeOpacity={0.2} strokeWidth={0.7} />
      <g fill="#f7efdc" fillOpacity={0.75} fontSize={8}>{[8, 12, 16, 20].map((north) => <text key={north} x={WIDTH - 11} y={project([0, north])[1] - 3} textAnchor="end">{north}°</text>)}{[112].map((east) => <text key={east} x={project([east, 0])[0] + 3} y={HEIGHT - 11}>{east}°</text>)}</g>
    </g>
  )
}

/** A rose of sixteen winds. */
const Rose = () => (
  <g transform="translate(462 150)">
    <circle r={33} fill="none" stroke="#f7efdc" strokeOpacity={0.6} strokeWidth={0.8} /><circle r={29.5} fill="none" stroke="#f7efdc" strokeOpacity={0.4} strokeWidth={2} strokeDasharray="1 4.79" />
    {[22.5, 67.5, 112.5, 157.5, 202.5, 247.5, 292.5, 337.5].map((turn) => <path key={turn} transform={`rotate(${turn})`} d="M0 -21L2 -4H-2Z" fill="#f7efdc" fillOpacity={0.5} />)}
    {[45, 135, 225, 315].map((turn) => <g key={turn} transform={`rotate(${turn})`}><path d="M0 -26V0H-4.6Z" fill="#e9d9b0" /><path d="M0 -26V0H4.6Z" fill="#8c7443" /></g>)}
    {[0, 90, 180, 270].map((turn) => <g key={turn} transform={`rotate(${turn})`}><path d="M0 -36V0L-6 -6Z" fill="#fff8e4" /><path d="M0 -36V0L6 -6Z" fill={turn ? '#16424b' : '#b3261e'} /></g>)}
    <circle r={3.4} fill="#e3ae3a" stroke="#12343a" strokeWidth={0.8} />
    <text y={-40} textAnchor="middle" fontSize={12} fontWeight={600} fill="#fff8e4">B</text>
  </g>
)

/** A junk with three ribbed sails on its way north. */
const Ship = () => (
  <g transform="translate(428 352)">
    <path d="M-26 13q6-4 12 0t12 0 12 0 12 0M-18 17.5q5-3 10 0t10 0 10 0" fill="none" stroke="#e8f7f0" strokeOpacity={0.75} strokeWidth={1.2} />
    <path d="M-19 5C-12 9 10 9 19 2L14 13H-13Z" fill="#6d3f26" stroke="#2f1b10" strokeWidth={0.8} />
    <path d="M-12 5V-14M0 6V-25M12 4V-13" stroke="#2f1b10" strokeWidth={1.1} />
    <g fill="#c9582c" stroke="#7a2f14" strokeWidth={0.7}><path d="M-12 -13C-19 -9 -20 -2 -19 3L-11 3.5Z" /><path d="M0 -24C-9 -18 -10 -4 -9 4L2 5Z" /><path d="M12 -12C6 -8 4 -2 5 3.5L13 2.5Z" /><path d="M-19 -3H-11.6M-17 -8.5H-12M-9.6 -3H1M-8.8 -10H.6M-6 -17H.2M4.6 -2H12.6M7 -7.5H12.2" /></g>
    <path d="M0 -25L7 -23.5L0 -21.5Z" fill="#b3261e" />
  </g>
)

interface View { x: number; y: number; zoom: number }
const WHOLE: View = { x: 0, y: 0, zoom: 1 }, MOST = 3
/** Keeps the chart over its window. */
const kept = ({ x, y, zoom }: View): View => ({ zoom, x: clamp(x, WIDTH * (1 - zoom), 0), y: clamp(y, HEIGHT * (1 - zoom), 0) })
const zoomed = ({ x, y, zoom }: View, to: number, px: number, py: number): View => { const next = clamp(to, 1, MOST), k = next / zoom; return kept({ zoom: next, x: px - (px - x) * k, y: py - (py - y) * k }) }

export interface ChartProps extends Coloured {
  /** Parcels that have arrived. The others are marked where somebody waits for them. */
  deliveredIds: readonly string[]
  /** The stamp that is being pressed right now. */
  fresh?: string | null
  /** Where the player is at the moment. */
  here?: string
  chosen: string
  onChoose: (id: string) => void
  className?: string
}

/** The country in relief, with a picture for every place the journal leads to. It can be dragged and enlarged. */
export function Chart({ stampIds, colours, deliveredIds, fresh = null, here, chosen, onChoose, className = '' }: ChartProps) {
  const [view, setView] = useState(WHOLE), [held, setHeld] = useState(false), box = useRef<HTMLDivElement>(null), touches = useRef(new Map<number, [number, number]>()), moved = useRef(0)
  // Somebody who picks a place from the list while the chart is enlarged wants to see it.
  const [shown, setShown] = useState(chosen)
  if (shown !== chosen) { setShown(chosen); if (view.zoom > 1) { const [x, y] = BADGES[chosen]!; setView(kept({ zoom: view.zoom, x: WIDTH / 2 - x * view.zoom, y: HEIGHT / 2 - y * view.zoom })) } }
  /** Pixels on the screen to units of the chart. */
  const units = (clientX: number, clientY: number): [number, number] => { const { left, top, width, height } = box.current!.getBoundingClientRect(); return [((clientX - left) / width) * WIDTH, ((clientY - top) / height) * HEIGHT] }

  useEffect(() => {
    const element = box.current!
    const wheel = (event: WheelEvent) => { event.preventDefault(); const [px, py] = units(event.clientX, event.clientY); setView((now) => zoomed(now, now.zoom * Math.exp(-event.deltaY * 0.0016), px, py)) }
    element.addEventListener('wheel', wheel, { passive: false })
    return () => element.removeEventListener('wheel', wheel)
  }, [])

  const down = (event: PointerEvent) => { touches.current.set(event.pointerId, units(event.clientX, event.clientY)); if (touches.current.size === 1) moved.current = 0 }
  const move = (event: PointerEvent) => {
    const before = touches.current.get(event.pointerId)
    if (!before) return
    const now = units(event.clientX, event.clientY), other = [...touches.current].find(([id]) => id !== event.pointerId)?.[1], dx = now[0] - before[0], dy = now[1] - before[1]
    touches.current.set(event.pointerId, now)
    moved.current += Math.hypot(dx, dy)
    if (moved.current < 4) return
    if (!held) { setHeld(true); box.current!.setPointerCapture(event.pointerId) }
    if (other) { const k = Math.hypot(now[0] - other[0], now[1] - other[1]) / Math.max(Math.hypot(before[0] - other[0], before[1] - other[1]), 1); setView((old) => zoomed(old, old.zoom * k, (now[0] + other[0]) / 2, (now[1] + other[1]) / 2)) }
    else setView((old) => kept({ ...old, x: old.x + dx, y: old.y + dy }))
  }
  const up = (event: PointerEvent) => { touches.current.delete(event.pointerId); if (!touches.current.size) setHeld(false) }
  const choose = (id: string) => { if (moved.current < 4) onChoose(id) }
  const step = (k: number) => setView((now) => zoomed(now, now.zoom * k, WIDTH / 2, HEIGHT / 2))

  // Pictures and names grow more slowly than the land, so that enlarging makes room between them.
  const calm = view.zoom ** -0.6, save = { stampIds, colours }
  const awaited = new Set(carried({ stampIds, deliveredIds }).map(({ to }) => to)), route = through(DESTINATIONS.map(({ at }) => project(at)))
  return (
    <div className={`relative ${className}`}>
      <div ref={box} onPointerDown={down} onPointerMove={move} onPointerUp={up} onPointerCancel={up} className={`size-full touch-pan-y overflow-hidden rounded-sm shadow-[0_0.6rem_2rem_rgb(18_52_58/0.45)] ${view.zoom > 1 ? 'touch-none' : ''} ${held ? 'cursor-grabbing' : 'cursor-grab'}`}>
        <svg viewBox={`0 0 ${WIDTH} ${HEIGHT}`} role="group" aria-label={t('Bản đồ Việt Nam với quần đảo Hoàng Sa và quần đảo Trường Sa')} className="block size-full text-ink select-none">
          <g style={{ transform: `translate(${view.x}px, ${view.y}px) scale(${view.zoom})`, transition: held ? 'none' : 'transform 0.25s ease-out' }}>
            <Relief save={save} />
            <Graticule />
            <Rose />
            <Ship />
            <g textAnchor="middle" fill="#f7efdc" className="font-hand">
              <text x={454} y={412} fontSize={19} letterSpacing={2}>{t('Biển Đông')}</text>
              <text x={252} y={222} fontSize={9} fillOpacity={0.9}>{t('Vịnh Bắc Bộ')}</text>
              <text x={62} y={586} fontSize={9} fillOpacity={0.9}>{t('Vịnh Thái Lan')}</text>
            </g>
            <g textAnchor="middle" fill="#6d6552" fontSize={11} letterSpacing={2}>
              <text x={318} y={34}>{t('Trung Quốc')}</text><text x={92} y={204}>{t('Lào')}</text><text x={46} y={312}>{t('Thái Lan')}</text><text x={92} y={378}>{t('Campuchia')}</text>
            </g>
            {/* The two archipelagos belong to the picture as much as the mainland. */}
            <g textAnchor="middle" fill="#12343a" fontWeight={600} className={PLACE} {...HALO}>
              {([[382, 226, t('Quần đảo Hoàng Sa'), t('(Đà Nẵng)')], [432, 598, t('Quần đảo Trường Sa'), t('(Khánh Hòa)')]] as const).map(([x, y, name, province]) => <text key={name} transform={`translate(${x} ${y}) scale(${calm})`}>{name}<tspan x={0} dy="1.15em" fontWeight={400} className={SMALL}>{province}</tspan></text>)}
            </g>
            <path d={route} fill="none" stroke="#f7efdc" strokeOpacity={0.75} strokeWidth={3.2} strokeLinecap="round" /><path d={route} fill="none" stroke="#b3261e" strokeWidth={1.5} strokeDasharray="5 3.6" strokeLinecap="round" />
            {DESTINATIONS.map(({ id, at, open }) => { const [x, y] = project(at), [bx, by] = BADGES[id]!; return <g key={id}><path d={`M${x} ${y}L${bx} ${by}`} stroke="#12343a" strokeOpacity={0.75} strokeWidth={0.9} /><circle cx={x} cy={y} r={open ? 4.6 : 3} fill={open ? '#b3261e' : '#f7efdc'} stroke={open ? '#f7efdc' : '#12343a'} strokeWidth={1.3} />{here === id && <circle cx={x} cy={y} r={5} fill="none" stroke="#b3261e" strokeWidth={1.6} className="animate-ping [transform-box:fill-box] origin-center" />}</g> })}
            {DESTINATIONS.map(({ id, name }) => {
              const [x, y] = BADGES[id]!, picked = chosen === id, size = 0.92
              return (
                <g key={id} transform={`translate(${x} ${y}) scale(${calm})`} role="button" tabIndex={0} aria-label={name} aria-pressed={picked} onClick={() => choose(id)} onKeyDown={(event) => { if (event.key === 'Enter' || event.key === ' ') { event.preventDefault(); onChoose(id) } }} className="group cursor-pointer outline-none">
                  <g transform={`scale(${size})`}>
                    <circle r={33} fill="none" stroke="#b3261e" strokeWidth={3} opacity={picked ? 1 : 0} className="transition-opacity group-focus-visible:opacity-100" />
                    <g className="transition-transform duration-200 group-hover:scale-110"><Badge id={id} share={shareOf(save, id)} />{awaited.has(id) && <Gift />}</g>
                    {stampIds.includes(id) && <g data-testid={`stamp-${id}`} transform="translate(27 -23) scale(.72)"><Seal fresh={fresh === id} /></g>}
                  </g>
                  <text y={28 * size + 13} textAnchor="middle" fill={shareOf(save, id) > 0 ? '#b3261e' : '#12343a'} fontWeight={600} className={PLACE} {...HALO}>{name}</text>
                </g>
              )
            })}
          </g>
          <Frame />
        </svg>
      </div>
      <div className="absolute top-3 right-3 flex overflow-hidden rounded-md bg-paper text-xl font-semibold text-ink shadow-lg [&>button]:size-11 [&>button]:cursor-pointer [&>button:hover]:bg-ink/10 [&>button:disabled]:opacity-35">
        <button type="button" aria-label={t('Phóng to')} disabled={view.zoom >= MOST} onClick={() => step(1.5)}>+</button>
        <button type="button" aria-label={t('Thu nhỏ')} disabled={view.zoom <= 1} onClick={() => step(1 / 1.5)}>−</button>
      </div>
    </div>
  )
}

export const RATIO = `${WIDTH} / ${HEIGHT}`
