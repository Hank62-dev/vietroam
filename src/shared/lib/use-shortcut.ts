import { useEffect, useEffectEvent } from 'react'
import { bindings, type Action } from './bindings'
import { isTyping } from './controls'

/** Calls back when the key for an action is pressed, whichever key the player has given it. */
export function useShortcut(key: Action | 'Escape', onPress: () => void, enabled = true) {
  const press = useEffectEvent(onPress)
  useEffect(() => {
    if (!enabled) return
    const listen = (event: KeyboardEvent) => {
      if (event.code !== (key === 'Escape' ? key : bindings[key]) || event.repeat || event.ctrlKey || event.metaKey || event.altKey || isTyping(event)) return
      event.preventDefault()
      press()
    }
    addEventListener('keydown', listen)
    return () => removeEventListener('keydown', listen)
  }, [key, enabled])
}
