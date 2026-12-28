import { useFrame } from '@react-three/fiber'
import { crowd, gather } from './gathering'

/** Set while another camera takes the picture. */
export const everybody = { wanted: false }

/** Draws all people but the player. Comes after everybody has moved, and right before the picture. */
export function Crowd() {
  useFrame(({ camera }) => { gather(camera, everybody.wanted) }, 0.5)
  return <primitive object={crowd} />
}
