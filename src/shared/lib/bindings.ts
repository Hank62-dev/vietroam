/** What a key can be asked to do. */
export const ACTIONS = ['forward', 'back', 'left', 'right', 'run', 'jump', 'dive', 'act', 'bag', 'photo', 'journal', 'map'] as const
export type Action = (typeof ACTIONS)[number]
export type Bindings = Record<Action, string>

/** Keys by their place on the keyboard, so that Vietnamese typing modes do not matter. */
export const DEFAULT_KEYS: Readonly<Bindings> = { forward: 'KeyW', back: 'KeyS', left: 'KeyA', right: 'KeyD', run: 'ShiftLeft', jump: 'Space', dive: 'KeyQ', act: 'KeyE', bag: 'KeyB', photo: 'KeyC', journal: 'KeyJ', map: 'KeyM' }

/** The keys in use now. Changed only by the settings. */
export const bindings: Bindings = { ...DEFAULT_KEYS }

/** These always work as well, whatever the player chose. */
const ALWAYS: Partial<Record<string, Action>> = { ArrowUp: 'forward', ArrowDown: 'back', ArrowLeft: 'left', ArrowRight: 'right', ShiftRight: 'run' }

export const actionOf = (code: string): Action | undefined => ACTIONS.find((action) => bindings[action] === code) ?? ALWAYS[code]

const NAMES: Record<string, string> = { Space: 'Space', ShiftLeft: 'Shift', ShiftRight: 'Shift', ControlLeft: 'Ctrl', ControlRight: 'Ctrl', Enter: 'Enter', Tab: 'Tab', Backquote: '`', Minus: '-', Equal: '=', BracketLeft: '[', BracketRight: ']', Semicolon: ';', Quote: "'", Comma: ',', Period: '.', Slash: '/', Backslash: '\\' }
export const keyName = (code: string) => NAMES[code] ?? code.replace(/^(Key|Digit)/, '').replace(/^Numpad/, 'Num ')

/** Keys that the browser or the game itself needs. */
export const canBind = (code: string) => code !== '' && !/^(Escape|Arrow|Meta|Alt|Control|F\d|Tab|Enter|ShiftRight|ContextMenu|CapsLock)/.test(code)

/** Gives a key to an action. Whoever had it before gets the old key in return, so that no action is left without one. */
export function rebind(keys: Bindings, action: Action, code: string): Bindings {
  const owner = ACTIONS.find((other) => keys[other] === code)
  return { ...keys, ...(owner && { [owner]: keys[action] }), [action]: code }
}
