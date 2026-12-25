import { useEffect, useEffectEvent } from 'react'
import { bindings, type Action } from './bindings'
import { isTyping } from './controls'

/** Calls back when the key for an action is pressed, whichever key the player has given it. */
export function useShortcut(key: Action | 'Escape', onPress: () => void, enabled = true) {
  const press = useEffectEvent(onPress)
  useEffect(() => {
    if (!enabled) return
    const listen = (event: KeyboardEvent) => {
      // Tab opens the journal too, unless somebody is on the way through the buttons with it.
      const tab = key === 'journal' && event.code === 'Tab' && !event.shiftKey && (event.target === document.body || event.target instanceof HTMLCanvasElement)
      if ((!tab && event.code !== (key === 'Escape' ? key : bindings[key])) || event.repeat || event.ctrlKey || event.metaKey || event.altKey || isTyping(event)) return
      event.preventDefault()
      press()
    }
    addEventListener('keydown', listen)
    return () => removeEventListener('keydown', listen)
  }, [key, enabled])
}
