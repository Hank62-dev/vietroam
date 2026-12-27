import { useEffect, useEffectEvent } from 'react'
import { isTyping } from './controls'

export const LETTERS = 'ABCDEFGH'
/** Which choice a key picks: A is the first one. Goes by the letter on the key, and by its place where a Vietnamese typing tool has already taken the letter. */
export function pickedBy({ key, code }: Pick<KeyboardEvent, 'key' | 'code'>, count: number): number | null {
  const letter = /^[a-z]$/i.test(key) ? key.toUpperCase() : /^Key[A-Z]$/.test(code) ? code.slice(3) : '', at = letter ? LETTERS.indexOf(letter) : -1
  return at >= 0 && at < count ? at : null
}

/** Lets the keys A, B, C… pick one of so many choices. */
export function useLetters(count: number, onPick: (index: number) => void) {
  const choose = useEffectEvent((event: KeyboardEvent) => {
    const picked = event.repeat || event.ctrlKey || event.metaKey || event.altKey || isTyping(event) ? null : pickedBy(event, count)
    if (picked === null) return
    event.preventDefault()
    onPick(picked)
  })
  useEffect(() => {
    const listen = (event: KeyboardEvent) => choose(event)
    addEventListener('keydown', listen)
    return () => removeEventListener('keydown', listen)
  }, [])
}
