import { lazy } from 'react'

export { TouchControls } from './ui/TouchControls'

const load = () => import('./ui/Player')

/** Brings the physics engine along, so it is not part of what the title screen waits for. */
export const Player = lazy(load)

/** Fetches the player in the background while someone looks at the title. */
export const preloadPlayer = () => { load().then(({ loadPhysics }) => loadPhysics()).catch(() => {}) }
