/** Pencil drawings for the boards. Those drawn to scale fill a box one unit high, or one unit long, and stand on y = 0; y grows upwards. */

/** Body of the towers at Tháp Bà: a square base, false storeys that get smaller, and a pointed door. */
export const ChamTower = () => (
  <g>
    <path d="M-.21 0V.05H-.19V.42H-.21V.46H-.17V.6H-.185V.63H-.135V.74H-.15V.77H-.1V.86H-.11V.885H-.055L-.03 .95 0 1 .03 .95 .055 .885H.11V.86H.1V.77H.15V.74H.135V.63H.185V.6H.17V.46H.21V.42H.19V.05H.21V0Z" className="fill-[#c98263]" />
    <path d="M-.19 .05H.19M-.19 .42H.19M-.17 .46H.17M-.17 .6H.17M-.135 .63H.135M-.135 .74H.135M-.1 .77H.1M-.1 .86H.1M-.13 .06V.41M.13 .06V.41M-.1 .47V.59M.1 .47V.59M-.07 .64V.73M.07 .64V.73" fill="none" />
    <path d="M-.06 0V.2Q-.05 .27 0 .33Q.05 .27 .06 .2V0Z" className="fill-ink/70" />
  </g>
)

export const Person = () => (
  <g className="fill-seal" stroke="none">
    <path d="M-.17 .87H.17L0 1.01Z" /><circle cy=".83" r=".075" />
    <path d="M-.12 .73Q0 .79 .12 .73L.17 .42 .11 .41 .085 .56 .1 0H.015L0 .34 -.015 0H-.1L-.085 .56 -.11 .41 -.17 .42Z" />
  </g>
)

/** One unit long, the head on the left. */
export const Whale = () => {
  const ribs = Array.from({ length: 13 }, (_, i) => { const x = 0.31 + i * 0.027, long = 0.105 * Math.sin(((i + 2) / 16) * Math.PI) + 0.012; return `M${x} .128Q${x + 0.03} ${0.128 - long * 0.7} ${x + 0.004} ${0.128 - long}` })
  const spine = Array.from({ length: 34 }, (_, i) => { const x = 0.29 + i * 0.0185, y = 0.135 - 0.05 * Math.max((x - 0.6) / 0.33, 0) ** 1.6, high = 0.018 * (1 - i / 46); return `M${x} ${y - 0.006}V${y + high}` })
  return (
    <g fill="none">
      <path d="M0 .085Q.1 .165 .24 .16L.3 .145 .29 .115 .23 .118Q.12 .12 0 .085Z" className="fill-[#efe3c6]" />
      <path d="M.005 .078Q.1 .02 .24 .062L.29 .1Q.2 .085 .11 .07 .05 .066 .005 .078Z" className="fill-[#efe3c6]" />
      <path d="M.29 .132H.6Q.8 .125 .93 .078" /><path d={spine.join('')} /><path d={ribs.join('')} />
      <path d="M.33 .1L.36 .055 .43 .012 .455 .008 .44 .022 .385 .065 .352 .105Z" className="fill-[#efe3c6]" />
      <path d="M.92 .083Q.95 .12 1 .125 .97 .09 .965 .075 .975 .05 1 .028 .95 .035 .92 .083Z" className="fill-[#efe3c6]" />
    </g>
  )
}

/** One unit high. */
export const Island = () => (
  <g>
    <path d="M-1.12 0Q-.98 .1 -.86 .19 -.74 .24 -.63 .4 -.5 .5 -.4 .66 -.28 .72 -.17 .88 -.08 .98 0 1 .1 .97 .2 .82 .3 .74 .43 .6 .56 .56 .68 .36 .8 .28 .92 .13 1.03 .08 1.1 0Z" className="fill-[#8fae79]" />
    <path d="M-.17 .88Q-.1 .6 -.22 .38M0 1Q.08 .68 .02 .44M.43 .6Q.36 .42 .42 .24M-.63 .4Q-.56 .24 -.62 .12M.2 .82Q.26 .62 .22 .5M-.4 .66Q-.36 .5 -.42 .34" fill="none" />
  </g>
)

/** One unit long. How many spans the new bridge has is told in two ways, so its piers stand under a plain deck without a number. */
export const Bridge = () => (
  <g>
    <path d="M0 .034H1V.046H0Z" className="fill-[#d9d2c0]" />
    <path d={[0.07, 0.19, 0.31, 0.43, 0.57, 0.69, 0.81, 0.93].map((x) => `M${x - 0.006} 0V.034H${x + 0.006}V0`).join('')} className="fill-[#d9d2c0]" />
    <path d="M0 .053H1" fill="none" /><path d={Array.from({ length: 15 }, (_, i) => `M${0.03 + i * 0.067} .046V.072`).join('')} fill="none" />
  </g>
)

/** Lattice tower of the cable car, one unit high. */
export const Pylon = () => {
  const wide = (y: number) => 0.15 - 0.125 * y ** 0.7, levels = [0, 0.16, 0.31, 0.45, 0.58, 0.69, 0.79, 0.88, 0.95]
  const cross = levels.slice(0, -1).map((y, i) => { const up = levels[i + 1]!, a = wide(y), b = wide(up); return `M${-a} ${y}L${b} ${up}M${a} ${y}L${-b} ${up}M${-b} ${up}H${b}` })
  return (
    <g fill="none">
      <path d={`M${levels.map((y) => `${-wide(y)} ${y}`).join('L')}M${levels.map((y) => `${wide(y)} ${y}`).join('L')}`} /><path d={cross.join('')} />
      <path d="M-.12 .95H.12V1H-.12Z" className="fill-seal" />
      <path d="M-1.1 .9Q-.5 .93 -.12 .985M.12 .985Q.6 .93 1.05 .84" /><path d="M.52 .925V.88M-.62 .915V.87" />
      <path d="M.48 .82H.56V.88H.48ZM-.66 .81H-.58V.87H-.66Z" className="fill-seal" />
    </g>
  )
}

/** A storey of the lotus tower, and a jar with a small fish in it. Both in a box of 10 by 10, y downwards. */
export const Petal = () => <path d="M.6 9.4Q-.3 5.2 2 3 3.1 4 3.4 5.2 3.7 2.4 5 .6 6.3 2.4 6.6 5.2 6.9 4 8 3 10.3 5.2 9.4 9.4ZM3.4 5.2Q3.5 7.6 4.2 9.3M6.6 5.2Q6.5 7.6 5.8 9.3" className="fill-[#e8a7ad]" />
export const Jar = () => (
  <g>
    <path d="M2.4 2.2Q1.3 2.8 1.3 4V8.4Q1.3 9.4 2.3 9.4H7.7Q8.7 9.4 8.7 8.4V4Q8.7 2.8 7.6 2.2Z" className="fill-[#cfe3de]" /><path d="M2.1 .7H7.9V2.2H2.1Z" className="fill-[#b98d5a]" />
    <path d="M2.7 6.2Q4.6 4.4 6.3 6.2L7.4 5.3V7.1L6.3 6.2Q4.6 8 2.7 6.2Z" className="fill-sea/70" stroke="none" />
  </g>
)

/** Hòn Trống Mái, one unit high: the cock on the left looks down on the hen. */
export const Roosters = () => (
  <g>
    <path d="M-.62 0Q-.66 .06 -.6 .11 -.74 .2 -.78 .36 -.8 .52 -.66 .6 -.56 .68 -.53 .8 -.5 .93 -.42 .98 -.36 1.02 -.32 .95L-.2 .9 -.31 .84Q-.3 .7 -.27 .58 -.2 .4 -.3 .22L-.4 .11Q-.37 .05 -.4 0Z" className="fill-[#b9b19c]" />
    <path d="M.32 0Q.28 .05 .33 .1 .2 .2 .18 .36 .1 .5 .16 .64 .08 .7 .02 .72L.13 .77Q.18 .86 .28 .82 .34 .7 .44 .6 .62 .58 .76 .66 .82 .5 .74 .34 .68 .18 .56 .1 .6 .05 .56 0Z" className="fill-[#b9b19c]" />
    <path d="M-.7 .3Q-.6 .36 -.5 .28M-.66 .48Q-.52 .54 -.4 .46M-.46 .76Q-.42 .7 -.36 .72M.28 .3Q.42 .38 .6 .3M.24 .48Q.36 .52 .48 .46" fill="none" />
    <path d="M-.75 .4Q-.7 .5 -.62 .5M.66 .56Q.72 .5 .7 .4" fill="none" className="stroke-[#5d7d4f]" />
  </g>
)

// All in a box of 10 by 10, y downwards.
/** A limestone island with its reflection. */
export const Islet = () => (
  <g>
    <path d="M1.6 7.6Q1.2 6.9 1.9 6.4 2 4 3.1 2.4 4 .9 5.1 1.3 6.2 1.9 6.7 3.4 8.3 4.2 8.2 6.4 8.8 7 8.3 7.6Z" className="fill-[#9db58a]" /><path d="M3.3 6.8Q3.1 5.2 3.7 4M5.6 6.6Q5.2 4.6 5.6 3M7.1 6.7Q6.8 5.8 7 5" fill="none" />
    <path d="M.8 7.7H9.2M2.4 8.5H7.2M4 9.2H6.4" fill="none" className="stroke-sea" />
  </g>
)
/** A chamber of the cave, with stone from above and from below. */
export const Chamber = () => (
  <g>
    <path d="M.4 9.4Q-.2 3.4 3 1.5 5.4 .1 7.6 1.8 10.2 4 9.6 9.4Z" className="fill-ink/75" />
    <path d="M2.6 1.8L3.1 4.6 3.7 1.4M4.8 .9L5.3 3.4 5.9 1M7 1.4L7.4 4.4 8 2.2M2 9.4L2.7 6.8 3.4 9.4M6.4 9.4L7.1 6 7.9 9.4" className="fill-[#dcc79c]" />
  </g>
)
/** A house on a raft. */
export const Raft = () => (
  <g>
    <path d="M2 7.2V4.4H8V7.2Z" className="fill-[#7fb5ae]" /><path d="M1.1 4.5L2.6 2.3H7.4L8.9 4.5Z" className="fill-[#c98263]" /><path d="M4.4 7.2V5.2H5.7V7.2" className="fill-ink/70" />
    <path d="M.7 7.2H9.3V7.9H.7Z" className="fill-[#c9a877]" /><path d="M1.2 8.3H2.8M4.2 8.3H5.8M7.2 8.3H8.8" fill="none" className="stroke-sea" />
  </g>
)
/** A few steps of stone. */
export const Step = () => <path d="M.6 9.4V7.4H3.4V5.2H6.2V3H9.4V9.4ZM3.4 7.4V9.4M6.2 5.2V9.4" className="fill-[#c9bfa6]" />
/** A stone with names on the back of a tortoise. */
export const Stele = () => (
  <g>
    <path d="M2.6 7V2.8Q2.6.6 5 .6 7.4.6 7.4 2.8V7Z" className="fill-[#a9a496]" /><path d="M3.6 3H6.4M3.6 4.2H6.4M3.6 5.4H6.4" fill="none" />
    <path d="M1.2 9.2Q1.2 6.8 5 6.8 8.4 6.8 8.6 8.6L9.7 7.8Q10.2 8.8 9 9.2Z" className="fill-[#8d8a6e]" />
  </g>
)
/** One storey of an eight-sided tower. Only its upper half shows once the next one stands in front. */
export const Storey = () => (
  <g>
    <path d="M1.4 1.2H8.6V10H1.4Z" className="fill-[#dcc3a2]" /><path d="M3.3 1.2V10M6.7 1.2V10" fill="none" />
    <path d="M.5 1.3Q1.4 1 1.9.1H8.1Q8.6 1 9.5 1.3Z" className="fill-[#a8664c]" /><path d="M4.4 4.4V2.9Q4.4 2.2 5 2.2 5.6 2.2 5.6 2.9V4.4Z" className="fill-[#5a3a2c]" />
  </g>
)
/** Tháp Rùa, one unit high. */
export const TurtleTower = () => (
  <g>
    <path d="M-.46 0H.46V.06H-.46ZM-.36 .06H.36V.42H-.36ZM-.39 .42H.39V.45H-.39ZM-.27 .45H.27V.71H-.27ZM-.3 .71H.3V.74H-.3ZM-.17 .74H.17V.88H-.17ZM-.23 .88Q-.1 .9 0 1 .1 .9 .23 .88Z" className="fill-[#cfc6ac]" />
    <path d="M-.29 .06V.26Q-.23 .34 -.17 .26V.06ZM-.06 .06V.26Q0 .34 .06 .26V.06ZM.17 .06V.26Q.23 .34 .29 .26V.06ZM-.21 .47V.6Q-.165 .66 -.12 .6V.47ZM-.045 .47V.6Q0 .66 .045 .6V.47ZM.12 .47V.6Q.165 .66 .21 .6V.47Z" className="fill-ink/80" />
    <circle cx="0" cy=".81" r=".035" className="fill-ink/80" />
  </g>
)
