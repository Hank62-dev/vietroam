import { ShaderChunk } from 'three'

/** What the shaders and the boats have to know about a destination. There is only one for as long as the page is open. */
export interface Place {
  /** Height of the open swell compared with that of Nha Trang. */
  calm: number
  /** Metres from the beach out to sea; negative on land. The same line as offShore() in `shore`. */
  offShore(x: number, z: number): number
  /** GLSL with HAZE, UNDER_WATER, lampLight(), and indoorsAt(), which is 1 where no daylight comes. */
  look: string
  /** GLSL with SURF, SHALLOWS, DEEP, MURK, RIPPLES, offShore(), along(), riverInside(), onBeachSide() and wildAt(). */
  shore: string
  /** Bare ground takes the colour of the mesh instead of that of beach sand. */
  painted?: boolean
  /** Light lost per metre of water: red, green, blue. */
  swallows?: readonly [number, number, number]
}
const SEA = [0.42, 0.075, 0.062] as const

let place: Place | undefined

/** Has to be called before the first picture: the shaders include these pieces when they are compiled. */
export function setPlace(next: Place) {
  place = next
  Object.assign(ShaderChunk, { place: next.look, place_shore: `const float CALM = ${next.calm.toFixed(3)};\nconst bool PAINTED = ${next.painted ?? false};\nconst vec3 SWALLOWS = vec3(${(next.swallows ?? SEA).map((share) => share.toFixed(3)).join(', ')});\n${next.shore}` })
}

export function currentPlace(): Place {
  if (!place) throw new Error('No place has been set')
  return place
}
