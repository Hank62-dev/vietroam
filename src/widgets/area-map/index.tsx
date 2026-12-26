import { useEffect, useMemo, useRef, useState, type PointerEvent, type WheelEvent } from 'react'
import { playerView } from '@/entities/player'
import { minutesFor, useAtlas, useWay, type Atlas } from '@/features/navigate'
import { t } from '@/shared/i18n'
import { clamp } from '@/shared/lib/math'
import { lengthOf, type Leg } from '@/shared/lib/route'
import type { Spot, Vec3 } from '@/shared/lib/world'
import { Dialog } from '@/shared/ui/dialog'
import { Icon, type IconName } from '@/shared/ui/icons'

export type PinKind = 'task' | 'sketch' | 'landmark' | 'food' | 'ride' | 'area'
/** A place on the map. */
export interface Pin {
  id: string
  kind: PinKind
  name: string
  detail: string
  position: Vec3
  radius: number
  /** The step of the story it belongs to. */
  stepId?: string
  /** Set for places where one has been and may go back to at once. */
  travel?: Pick<Spot, 'position' | 'yaw'>
}

const LOOK: Record<PinKind, { icon: IconName; color: string; title: string }> = {
  task: { icon: 'person', color: '#c8291d', title: t('Việc cần làm') }, sketch: { icon: 'pencil', color: '#c8291d', title: t('Góc vẽ') }, landmark: { icon: 'tower', color: '#8a4b22', title: t('Danh thắng') },
  food: { icon: 'bowl', color: '#c9760f', title: t('Ăn uống') }, ride: { icon: 'boat', color: '#176f80', title: t('Đi lại') }, area: { icon: 'flag', color: '#4c6b32', title: t('Khu vực') },
}
const GROUPS: { title: string; kinds: PinKind[] }[] = [
  { title: t('Việc cần làm'), kinds: ['task', 'sketch'] }, { title: LOOK.area.title, kinds: ['area'] }, { title: LOOK.landmark.title, kinds: ['landmark'] }, { title: LOOK.food.title, kinds: ['food'] }, { title: LOOK.ride.title, kinds: ['ride'] },
]

/** Which part of the map is shown: the place in the middle, and pixels for each metre. */
interface View { x: number; z: number; zoom: number }
const FAR = 0.25, NEAR = 9

interface Props {
  name: string
  pins: readonly Pin[]
  /** Looks for the way there. Null if there is none. */
  plan: (pin: Pin, signal: AbortSignal) => Promise<Leg[] | null | undefined>
  onLead: (pin: Pin) => void
  onTravel: (to: NonNullable<Pin['travel']>) => void
  /** Unfolds the map of the whole country. */
  onCountry: () => void
  onClose: () => void
}

function useSize() {
  const [size, setSize] = useState({ width: 0, height: 0 }), box = useRef<HTMLDivElement>(null)
  useEffect(() => {
    if (!box.current) return
    const observer = new ResizeObserver(([entry]) => { if (entry) setSize({ width: entry.contentRect.width, height: entry.contentRect.height }) })
    observer.observe(box.current)
    return () => observer.disconnect()
  }, [])
  return [size, box] as const
}

/** The sheet itself, which can be pushed around and brought closer. */
function Sheet({ atlas, view, legs, children, onView }: { atlas: Atlas; view: View; legs: readonly Leg[] | null; children: (place: (at: Vec3) => { left: number; top: number }) => React.ReactNode; onView: (view: View) => void }) {
  const [size, box] = useSize(), canvas = useRef<HTMLCanvasElement>(null), fingers = useRef(new Map<number, { x: number; y: number }>()), { edge, picture, scale } = atlas
  useEffect(() => { canvas.current?.getContext('2d')?.drawImage(picture, 0, 0) }, [picture])
  // Once the sheet lies still, what one looks at is drawn again as sharp as the screen.
  const survey = useAtlas((state) => state.survey), [close, setClose] = useState<Atlas | null>(null), lens = useRef<HTMLCanvasElement>(null)
  useEffect(() => {
    if (!survey || !size.width || view.zoom < scale * 1.15) return
    let alive = true
    const timer = setTimeout(() => {
      const wide = (size.width / view.zoom) * 0.65, deep = (size.height / view.zoom) * 0.65, piece = { x: [view.x - wide, view.x + wide], z: [view.z - deep, view.z + deep] } as const
      void survey.draw(piece, Math.min(Math.max(wide, deep) * 2 * view.zoom * Math.min(devicePixelRatio, 1.5), 2400)).then((next) => { if (alive) setClose(next) }, () => {})
    }, 160)
    return () => { alive = false; clearTimeout(timer) }
  }, [survey, size, view, scale])
  useEffect(() => { if (close) lens.current?.getContext('2d')?.drawImage(close.picture, 0, 0) }, [close])
  const place = ([x, , z]: Vec3) => ({ left: size.width / 2 + (x - view.x) * view.zoom, top: size.height / 2 + (z - view.z) * view.zoom })
  const move = (next: View) => onView({ zoom: clamp(next.zoom, FAR, NEAR), x: clamp(next.x, ...edge.x), z: clamp(next.z, ...edge.z) })
  /** Whatever lies under the pointer stays there. */
  const zoomAt = (left: number, top: number, factor: number, from = view) => {
    const zoom = clamp(from.zoom * factor, FAR, NEAR), dx = left - size.width / 2, dz = top - size.height / 2
    move({ zoom, x: from.x + dx / from.zoom - dx / zoom, z: from.z + dz / from.zoom - dz / zoom })
  }
  const down = (event: PointerEvent<HTMLDivElement>) => { event.currentTarget.setPointerCapture(event.pointerId); fingers.current.set(event.pointerId, { x: event.clientX, y: event.clientY }) }
  const drag = (event: PointerEvent<HTMLDivElement>) => {
    const before = fingers.current.get(event.pointerId)
    if (!before) return
    const now = { x: event.clientX, y: event.clientY }, other = [...fingers.current].find(([id]) => id !== event.pointerId)?.[1], box = event.currentTarget.getBoundingClientRect()
    fingers.current.set(event.pointerId, now)
    if (!other) return move({ ...view, x: view.x - (now.x - before.x) / view.zoom, z: view.z - (now.y - before.y) / view.zoom })
    zoomAt((now.x + other.x) / 2 - box.left, (now.y + other.y) / 2 - box.top, Math.hypot(now.x - other.x, now.y - other.y) / Math.max(Math.hypot(before.x - other.x, before.y - other.y), 1))
  }
  const up = ({ pointerId }: PointerEvent) => { fingers.current.delete(pointerId) }
  const wheel = (event: WheelEvent<HTMLDivElement>) => { const box = event.currentTarget.getBoundingClientRect(); zoomAt(event.clientX - box.left, event.clientY - box.top, Math.exp(-event.deltaY * 0.0016)) }
  const corner = place([edge.x[0], 0, edge.z[0]]), inner = close && place([close.edge.x[0], 0, close.edge.z[0]])
  return (
    <div ref={box} onPointerDown={down} onPointerMove={drag} onPointerUp={up} onPointerCancel={up} onWheel={wheel} className="absolute inset-0 cursor-grab touch-none overflow-hidden max-sm:bottom-[46%] sm:left-[21rem] bg-[#a9d3d6] select-none active:cursor-grabbing">
      <canvas ref={canvas} width={picture.width} height={picture.height} aria-hidden className="absolute top-0 left-0 max-w-none origin-top-left" style={{ transform: `translate(${corner.left}px, ${corner.top}px) scale(${view.zoom / scale})` }} />
      {close && inner && view.zoom >= scale * 1.15 && <canvas ref={lens} key={close.edge.x.join() + close.scale} width={close.picture.width} height={close.picture.height} aria-hidden className="absolute top-0 left-0 max-w-none origin-top-left" style={{ transform: `translate(${inner.left}px, ${inner.top}px) scale(${view.zoom / close.scale})` }} />}
      <svg aria-hidden className="pointer-events-none absolute inset-0 size-full">
        {legs?.map(({ points }, i) => {
          const line = points.map((at) => { const { left, top } = place(at); return `${left.toFixed(1)},${top.toFixed(1)}` }).join(' ')
          return <g key={i} fill="none" strokeLinecap="round" strokeLinejoin="round"><polyline points={line} stroke="#fff8e6" strokeWidth="9" /><polyline points={line} stroke="#c8291d" strokeWidth="5" /></g>
        })}
        {legs?.map(({ then }, i) => { if (!then) return null; const a = place(then.from), b = place(then.to); return <line key={i} x1={a.left} y1={a.top} x2={b.left} y2={b.top} stroke="#176f80" strokeWidth="3.5" strokeDasharray="2 9" strokeLinecap="round" /> })}
      </svg>
      {children(place)}
    </div>
  )
}

/** Which way the player looks, for as long as the map is open. */
function You({ left, top, yaw }: { left: number; top: number; yaw: number }) {
  return (
    <span className="pointer-events-none absolute z-20 -translate-1/2" style={{ left, top }}>
      <span aria-hidden className="absolute inset-0 m-auto size-12 -translate-0 animate-ping rounded-full bg-[#176f80]/25 [animation-duration:2.4s]" />
      <svg viewBox="-12 -12 24 24" className="relative block size-8 drop-shadow" style={{ rotate: `${-yaw}rad` }} role="img" aria-label={t('Bạn đang ở đây')}><path d="M0-10 7.5 8 0 4-7.5 8z" fill="#12343a" stroke="#fff8e6" strokeWidth="2.4" strokeLinejoin="round" /></svg>
    </span>
  )
}

/** Everything one may want to find here, with the way to it: drawn from what one can really walk on. */
export function AreaMap({ name, pins, plan, onLead, onTravel, onCountry, onClose }: Props) {
  const atlas = useAtlas((state) => state.atlas), way = useWay(), [you] = useState(() => ({ at: playerView.position.toArray() as Vec3, yaw: playerView.facing }))
  const wanted = pins.find(({ stepId, position }) => stepId && way.goal && Math.hypot(position[0] - way.goal.position[0], position[2] - way.goal.position[2]) < 1) ?? pins.find(({ id }) => id === way.goal?.id)
  const [chosen, setChosen] = useState<string | null>(wanted?.id ?? null), pin = pins.find(({ id }) => id === chosen) ?? null
  // Close enough to read the names around, with the goal in sight if that is possible.
  const [view, setView] = useState<View>(() => {
    const to = wanted?.position ?? you.at, apart = Math.hypot(to[0] - you.at[0], to[2] - you.at[2])
    return { x: (to[0] + you.at[0]) / 2, z: (to[2] + you.at[2]) / 2, zoom: clamp((Math.min(innerWidth * 0.6, innerHeight) * 0.62) / Math.max(apart, 60), FAR, 4) }
  })
  const [found, setFound] = useState<{ id: string; legs: Leg[] | null } | null>(null), search = useRef(plan)
  useEffect(() => {
    if (!pin || found?.id === pin.id) return
    const job = new AbortController()
    void search.current(pin, job.signal).then((legs) => { if (legs !== undefined && !job.signal.aborted) setFound({ id: pin.id, legs }) })
    return () => job.abort()
  }, [pin, found])
  const legs = found && found.id === chosen ? found.legs : null, metres = legs?.reduce((sum, { points }) => sum + lengthOf(points), 0)
  const away = useMemo(() => new Map(pins.map(({ id, position }) => [id, Math.round(Math.hypot(position[0] - you.at[0], position[2] - you.at[2]) / 5) * 5])), [pins, you])
  const pick = (next: Pin) => { setChosen(next.id); setView((now) => ({ x: (next.position[0] + you.at[0]) / 2, z: (next.position[2] + you.at[2]) / 2, zoom: clamp((Math.min(innerWidth * 0.6, innerHeight) * 0.62) / Math.max(Math.hypot(next.position[0] - you.at[0], next.position[2] - you.at[2]), 60), Math.min(now.zoom, 1), 4) })) }
  const zoomBy = (factor: number) => setView((now) => ({ ...now, zoom: clamp(now.zoom * factor, FAR, NEAR) }))
  const tool = 'grid size-11 cursor-pointer place-items-center bg-paper text-ink hover:bg-white [&_svg]:size-5 [&_svg]:fill-none [&_svg]:stroke-current [&_svg]:stroke-2'
  return (
    <Dialog label={t('Bản đồ {0}', name)} onClose={onClose} className="h-dvh max-h-none w-screen max-w-none overflow-hidden">
      {atlas ? (
        <Sheet atlas={atlas} view={view} legs={legs} onView={setView}>
          {(place) => (
            <>
              {pins.filter(({ kind }) => kind === 'area').map((area) => (
                <button key={area.id} type="button" tabIndex={-1} onPointerDown={(event) => event.stopPropagation()} onClick={() => pick(area)} style={place(area.position)} className="absolute -translate-1/2 cursor-pointer font-hand text-base/[1.7] whitespace-nowrap text-ink [paint-order:stroke] [-webkit-text-stroke:5px_#fff8e6]">{area.name}</button>
              ))}
              {pins.filter(({ kind }) => kind !== 'area').map((one) => {
                const { icon, color } = LOOK[one.kind], on = one.id === chosen, story = one.stepId !== undefined
                return (
                  <button key={one.id} type="button" tabIndex={-1} title={one.name} aria-label={one.name} onPointerDown={(event) => event.stopPropagation()} onClick={() => pick(one)} style={place(one.position)} className={`absolute -translate-x-1/2 -translate-y-full cursor-pointer ${on ? 'z-10' : story ? 'z-[5]' : ''}`}>
                    <span className={`grid origin-bottom place-items-center rounded-[50%_50%_50%_4%] border-2 border-[#fff8e6] text-[#fff8e6] shadow-[0_2px_5px_rgb(18_52_58/0.4)] transition-transform [rotate:-45deg] [&_svg]:rotate-45 [&_svg]:fill-none [&_svg]:stroke-current [&_svg]:stroke-2 ${story || on ? 'size-10 [&_svg]:size-5' : 'size-7 [&_svg]:size-3.5'} ${on ? 'scale-115' : ''}`} style={{ background: color }}><Icon name={icon} /></span>
                  </button>
                )
              })}
              <You {...place(you.at)} yaw={you.yaw} />
            </>
          )}
        </Sheet>
      ) : <p className="absolute inset-0 grid place-items-center bg-[#a9d3d6] font-hand text-xl">{t('Đang vẽ bản đồ…')}</p>}

      <aside className="absolute inset-x-0 bottom-0 flex max-h-[46%] flex-col bg-paper shadow-2xl sm:inset-y-0 sm:right-auto sm:max-h-none sm:w-[21rem]">
        <header className="flex items-center justify-between gap-3 px-4 pt-3 pb-2">
          <h2 className="font-hand text-xl/[1.8]">{name}</h2>
          <button type="button" onClick={onCountry} className="flex min-h-11 cursor-pointer items-center gap-2 rounded-md px-3 text-sm font-semibold hover:bg-ink/8 [&_svg]:size-5 [&_svg]:fill-none [&_svg]:stroke-current [&_svg]:stroke-2"><Icon name="map" />{t('Cả nước')}</button>
        </header>
        {pin && (
          <section aria-live="polite" className="mx-3 mb-2 rounded-md bg-ink p-4 text-paper">
            <h3 className="text-lg font-bold text-balance">{pin.name}</h3>
            {pin.detail && <p className="mt-1 line-clamp-3 text-sm text-pretty opacity-90 max-sm:line-clamp-1">{pin.detail}</p>}
            <p className="mt-2 text-sm font-semibold tabular-nums">
              {found?.id !== pin.id ? t('Đang tìm đường…') : !legs ? t('Chưa tìm ra lối đi bộ. Cứ nhắm hướng chấm đỏ mà đi.') : t('Đi bộ {0} m, chừng {1} phút', Math.round(metres!), minutesFor(metres!))}
              {legs?.map(({ then }) => then && <span key={then.id} className="block font-normal opacity-90">{then.id.startsWith('cable') ? t('Có một chặng cáp treo tới {0}', then.name) : t('Có một chặng thuyền, tàu tới {0}', then.name)}</span>)}
            </p>
            <div className="mt-3 flex gap-2">
              <button type="button" data-first onClick={() => onLead(pin)} className="flex min-h-12 flex-1 cursor-pointer items-center justify-center gap-2 rounded-md bg-seal px-4 font-bold hover:bg-[#cc3128] [&_svg]:size-5 [&_svg]:fill-current"><Icon name="steps" />{t('Dẫn đường')}</button>
              {pin.travel && <button type="button" onClick={() => onTravel(pin.travel!)} className="min-h-12 cursor-pointer rounded-md border border-paper/50 px-4 font-semibold hover:bg-paper/15">{t('Tới ngay')}</button>}
            </div>
          </section>
        )}
        <div className="min-h-0 flex-1 overflow-y-auto px-3 pb-4">
          {GROUPS.map(({ title, kinds }) => {
            const some = pins.filter(({ kind }) => kinds.includes(kind)).sort((a, b) => away.get(a.id)! - away.get(b.id)!)
            return some.length > 0 && (
              <section key={title}>
                <h3 className="px-2 pt-3 pb-1 text-sm font-bold text-ink/70">{title}</h3>
                <ul>
                  {some.map((one) => (
                    <li key={one.id}>
                      <button type="button" aria-pressed={one.id === chosen} onClick={() => pick(one)} className="flex min-h-11 w-full cursor-pointer items-center gap-3 rounded-md px-2 py-1 text-left hover:bg-ink/8 aria-pressed:bg-ink/12">
                        <span className="grid size-7 shrink-0 place-items-center rounded-full text-[#fff8e6] [&_svg]:size-4 [&_svg]:fill-none [&_svg]:stroke-current [&_svg]:stroke-2" style={{ background: LOOK[one.kind].color }}><Icon name={LOOK[one.kind].icon} /></span>
                        <span className="min-w-0 flex-1 font-semibold">{one.name}</span>
                        <span className="text-sm text-ink/70 tabular-nums">{away.get(one.id)} m</span>
                      </button>
                    </li>
                  ))}
                </ul>
              </section>
            )
          })}
        </div>
      </aside>

      <button type="button" data-first={pin ? undefined : true} onClick={onClose} aria-label={t('Đóng')} className={`${tool} absolute top-3 right-3 rounded-full shadow-lg`}><Icon name="close" /></button>
      <div className="absolute right-3 bottom-4 flex flex-col divide-y divide-ink/15 overflow-hidden rounded-md shadow-lg max-sm:bottom-[calc(46%+1rem)]">
        <button type="button" onClick={() => zoomBy(1.5)} aria-label={t('Phóng to')} className={tool}><Icon name="plus" /></button>
        <button type="button" onClick={() => zoomBy(1 / 1.5)} aria-label={t('Thu nhỏ')} className={tool}><Icon name="minus" /></button>
        <button type="button" onClick={() => setView({ x: you.at[0], z: you.at[2], zoom: 3 })} aria-label={t('Về chỗ tôi đứng')} className={tool}><Icon name="here" /></button>
      </div>
    </Dialog>
  )
}
