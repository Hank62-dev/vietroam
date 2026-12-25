import { lazy } from 'react'

const scene = () => import('./ui/PlayScene'), face = () => import('./ui/PlayInterface'), studio = () => import('./ui/Studio')

// Physics, photo mode and the journal are not part of what the title screen waits for.
export const PlayScene = lazy(scene)
export const PlayInterface = lazy(face)
/** Draws the journal's pictures. Can start while the title is still showing. */
export const Studio = lazy(studio)

/** Fetches the game in the background while someone looks at the title. */
export const preloadPlay = () => { Promise.all([scene().then(({ loadPhysics, loadTraveller }) => Promise.all([loadPhysics(), loadTraveller()])), face()]).catch(() => {}) }

export { chosenRegion, HOME, justArrived, loadRegion, region, travelTo } from './region'
