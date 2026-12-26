import { lazy } from 'react'

const scene = () => import('./ui/PlayScene'), face = () => import('./ui/PlayInterface'), studio = () => import('./ui/Studio')

// Physics, photo mode and the journal are not part of what the title screen waits for.
export const PlayScene = lazy(scene)
export const PlayInterface = lazy(face)
/** Draws the journal's pictures once it is `on`. Its shaders are asked for together with all others. */
export const Studio = lazy(studio)

/** Fetches the game itself and builds its world, so that whoever presses Start stands in it at once. */
export const preloadPlay = () => Promise.all([scene().then(({ loadWorld, loadTraveller }) => Promise.all([loadWorld(), loadTraveller()])), face()]).then(() => {}, () => {})

export { chosenRegion, HOME, justArrived, loadRegion, region, travelTo } from './region'
