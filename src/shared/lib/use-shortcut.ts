import { useEffect, useEffectEvent } from 'react'
import { isTyping } from './controls'

/** Calls back when a key is pressed, by its place on the keyboard, so that Vietnamese typing modes do not matter. */
export function useShortcut(code: string, onPress: () => void, enabled = true) {
  const press = useEffectEvent(onPress)
  useEffect(() => {
    if (!enabled) return
    const listen = (event: KeyboardEvent) => {
      if (event.code !== code || event.repeat || event.ctrlKey || event.metaKey || event.altKey || isTyping(event)) return
      event.preventDefault()
      press()
    }
    addEventListener('keydown', listen)
    return () => removeEventListener('keydown', listen)
  }, [code, enabled])
}
