const TOUCH = () => matchMedia('(pointer: coarse)').matches

/** On a phone the address bar takes a fifth of the height. Has to follow a touch; an iPhone cannot do it, and then everything stays as it is. */
export function fillScreen() {
  if (TOUCH() && !document.fullscreenElement) void document.documentElement.requestFullscreen?.({ navigationUI: 'hide' }).catch(() => {})
}

/** Going to another place loads the page anew, which ends it. The first touch there brings it back, but only that one: whoever leaves it wants out. */
export const fillScreenAgain = () => addEventListener('pointerup', fillScreen, { once: true })
