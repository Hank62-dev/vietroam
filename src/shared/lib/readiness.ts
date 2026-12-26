import { DefaultLoadingManager } from 'three'

// What the first picture has to wait for. It is shown when the place is complete, not while houses still pop up.

let begun = 0, over = 0, files = 0, arrived = 0
DefaultLoadingManager.onProgress = (_, loaded, total) => { files = total; arrived = loaded }

/** Something the place cannot do without is on its way. Call what it returns when it is there. */
export function hold(): () => void {
  let held = true
  begun++
  return () => { if (held) { held = false; over++ } }
}

/** How much of all that is there, 0 to 1. More may still be asked for. */
export const share = () => (begun + files ? (over + arrived) / (begun + files) : 0)
export const complete = () => over === begun && arrived === files
