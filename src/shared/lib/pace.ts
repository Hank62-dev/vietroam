import { REST } from '@/shared/config/debug'

/** Pictures are drawn in every frame. Only the tests on machines without a graphics card leave most of them out, so that the game itself keeps its speed. */
let next = 0, due = true

/** At the start of a frame. */
export function beginFrame() { due = !REST || performance.now() >= next }
/** Whether this frame shows a new picture. */
export const drawsNow = () => due
/** After drawing. */
export function drawn() { if (REST) next = performance.now() + REST * 1000 }
/** What was drawn is gone. */
export function drawAgain() { next = 0 }
