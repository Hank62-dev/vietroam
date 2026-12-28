import { useFrame } from '@react-three/fiber'
import { use, useEffect, useMemo, useRef, type Ref, type RefObject } from 'react'
import { Vector3, type Group } from 'three'
import type { Look } from '@/shared/config/look'
import { gameClock } from '@/shared/lib/game-clock'
import { loadBody, loadGear } from './bodies'
import { createFigure, type Motion } from './figure'
import { loadMoves } from './moves'

const IDLE: Motion = { speed: 0, grounded: true }, place = new Vector3()

/** Everything one kind of person needs. Kept, so that asking twice costs nothing. */
const wanted = new Map<Look['body'], Promise<[Awaited<ReturnType<typeof loadBody>>, Awaited<ReturnType<typeof loadMoves>>, Awaited<ReturnType<typeof loadGear>>]>>()
export function loadPerson({ body }: Look) {
  let person = wanted.get(body)
  if (!person) wanted.set(body, (person = Promise.all([loadBody(body), loadMoves(), loadGear()])))
  return person
}

interface Props {
  ref?: Ref<Group>
  name?: string
  look: Look
  /** Read every frame. Someone without it stands still and breathes. */
  motion?: RefObject<Motion>
  /** Keeps a crowd from moving in step. */
  offset?: number
  /** Drawn by itself and not with everybody else: only the player, who has to look right from close by. */
  alone?: boolean
}

/** A person with a skeleton, dressed and moving. Suspends until the model is there. */
export function Person({ ref, name, look, motion, offset = 0, alone = false }: Props) {
  const [body, moves, gear] = use(loadPerson(look)), figure = useMemo(() => createFigure(body, moves, look, gear, offset, alone), [body, moves, look, gear, offset, alone])
  const waited = useRef(0), shown = useRef(false)
  useEffect(() => { const leave = figure.join(); return () => { leave?.(); figure.dispose() } }, [figure])
  useFrame(({ camera }) => {
    if (figure.root.parent?.parent?.visible === false || figure.root.parent?.visible === false) return
    const away = figure.root.getWorldPosition(place).distanceTo(camera.position)
    // Those far away move in fewer, larger steps, and beyond the haze not at all.
    waited.current += gameClock.delta
    if (shown.current && (gameClock.delta === 0 || waited.current < (!figure.seen() ? 0.25 : away < 16 ? 0 : away < 34 ? 0.03 : away < 60 ? 0.06 : 0.12))) return
    figure.update(waited.current, motion?.current ?? IDLE, away)
    waited.current = 0
    shown.current = true
  })
  return <primitive object={figure.root} ref={ref} name={name ?? ''} />
}
