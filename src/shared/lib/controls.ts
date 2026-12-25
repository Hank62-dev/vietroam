import { actionOf, type Action } from './bindings'
import { clamp } from './math'

/** What the player's hands are doing. Written by events, read once per frame. */
export const controls = {
  held: new Set<Action>(),
  stick: { x: 0, y: 0 },
  jump: false,
  yaw: 0,
  pitch: 0.18,
  /** Turning is slower when zoomed in. */
  sensitivity: 1,
  /** The player's own choice. `lookUp` is -1 when pushing the mouse forward should look down. */
  lookSpeed: 1,
  lookUp: 1,
  /** Wheel movement since it was last read. Whoever holds the camera decides what it does. */
  scroll: 0,
  /** Whether a click on the picture hides the mouse. Photo mode needs it for its buttons. */
  lockable: true,
}

const MOVES: Partial<Record<Action, [number, number]>> = { forward: [0, 1], back: [0, -1], left: [-1, 0], right: [1, 0] }
/** Pushing the touch stick this far means running. */
const RUN_PUSH = 0.92

/** Wanted movement relative to the camera: x to the right, y forward, length 0 to 1. */
export function readMove() {
  let { x, y } = controls.stick
  const run = Math.hypot(x, y) > RUN_PUSH || controls.held.has('run')
  for (const action of controls.held) {
    const move = MOVES[action]
    if (move) { x += move[0]; y += move[1] }
  }
  const length = Math.max(Math.hypot(x, y), 1)
  return { x: x / length, y: y / length, run }
}

export function look(dx: number, dy: number, speed: number) {
  const turn = speed * controls.sensitivity * controls.lookSpeed
  controls.yaw -= dx * turn
  controls.pitch = clamp(controls.pitch + dy * turn * controls.lookUp, -1.1, 1.25)
}

export function releaseAll() {
  controls.held.clear()
  controls.stick.x = controls.stick.y = 0
  controls.jump = false
}

/** A key that belongs to the form field under the cursor. A slider only needs the arrows. */
export function isTyping({ target, code }: KeyboardEvent) {
  if (!(target instanceof HTMLElement)) return false
  if (target instanceof HTMLInputElement && target.type === 'range') return code.startsWith('Arrow')
  return target.matches('select, input, textarea')
}

export function takeScroll() {
  const { scroll } = controls
  controls.scroll = 0
  return scroll
}

/** What Vietnamese typing programs send instead of W, without telling which key it was. */
const TELEX_W = /^[wưăơ]$/i
/** Such a key comes without its release, unless the program lets that through. */
const TELEX_HOLD_MS = 700

/** Keyboard anywhere on the page, mouse on the canvas. Returns a function that stops listening. */
export function listen(canvas: HTMLCanvasElement) {
  const stop = new AbortController(), on = { signal: stop.signal }
  let dragging = false, letGo: ReturnType<typeof setTimeout> | undefined

  addEventListener('keydown', (event) => {
    if (event.ctrlKey || event.metaKey || event.altKey || isTyping(event)) return
    const typed = event.code === '' && TELEX_W.test(event.key), code = typed ? 'KeyW' : event.code, action = actionOf(code)
    if (action !== 'jump' && action !== 'run' && action !== 'dive' && !(action && MOVES[action])) return
    if (event.code === 'Space' && event.target instanceof HTMLButtonElement) return
    if (!event.code.startsWith('Shift')) event.preventDefault()     // arrows and Space would scroll
    if (action === 'jump' && !event.repeat) controls.jump = true
    controls.held.add(action)
    clearTimeout(letGo)
    if (typed) letGo = setTimeout(() => controls.held.delete(action), TELEX_HOLD_MS)
  }, on)
  addEventListener('keyup', ({ code }) => {
    const action = actionOf(code)
    if (action) controls.held.delete(action)
  }, on)
  addEventListener('blur', releaseAll, on)

  canvas.addEventListener('pointerdown', (event) => {
    if (event.pointerType !== 'mouse') return
    dragging = true
    // Some browsers refuse the lock, for example right after Esc. Dragging still works then.
    if (event.button === 0 && controls.lockable) void Promise.resolve(canvas.requestPointerLock()).catch(() => {})
  }, on)
  addEventListener('pointerup', () => { dragging = false }, on)
  addEventListener('pointermove', (event) => {
    if (event.pointerType === 'mouse' && (dragging || document.pointerLockElement === canvas)) look(event.movementX, event.movementY, 0.0028)
  }, on)
  canvas.addEventListener('wheel', (event) => {
    event.preventDefault()
    controls.scroll += event.deltaY
  }, { ...on, passive: false })

  return () => {
    stop.abort()
    releaseAll()
    if (document.pointerLockElement === canvas) document.exitPointerLock()
  }
}
