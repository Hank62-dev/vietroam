import { useFrame } from '@react-three/fiber'
import { useMemo, useRef } from 'react'
import { AdditiveBlending, MeshStandardMaterial, ShaderMaterial, type Group, type Mesh, type Points } from 'three'
import { playerView } from '@/entities/player'
import { easeShare } from '@/shared/lib/math'
import { playEffect } from '@/shared/lib/sound'
import { chance, range } from '@/shared/nature/models/build'
import { bayUniforms } from '@/shared/nature/shaders/common'
import { bulbPoints, createSparkle, sizeSparkle, type Bulb } from '@/shared/nature/shaders/sparkle'
import { buildTurtle, glance, turtleAt } from './turtle'

const glow = { value: 0 }
/** Old gold: it takes the light of the day, and has some of its own in the dark. */
const gold = new MeshStandardMaterial({ vertexColors: true, roughness: 0.34, metalness: 0.35 })
gold.onBeforeCompile = (shader) => {
  shader.uniforms.uGlow = glow
  shader.fragmentShader = shader.fragmentShader.replace('#include <common>', '#include <common>\nuniform float uGlow;').replace('#include <emissivemap_fragment>', /* glsl */ `#include <emissivemap_fragment>
    totalEmissiveRadiance += diffuseColor.rgb * uGlow * (0.5 + 1.3 * pow(1.0 - abs(dot(normalize(normal), normalize(vViewPosition))), 2.0));`)
}

/** Rings that run out over the water, the wake behind, and after dark the light from below. */
const water = new ShaderMaterial({
  uniforms: { ...bayUniforms, uUp: { value: 0 }, uGold: glow }, transparent: true, depthWrite: false, blending: AdditiveBlending,
  vertexShader: 'varying vec2 vAt; void main() { vAt = position.xy; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }',
  fragmentShader: /* glsl */ `varying vec2 vAt; uniform float uTime, uUp, uGold, uDay;
    void main() {
      vec2 p = vAt / vec2(1.0, 0.72); float away = length(p), edge = smoothstep(5.4, 1.2, length(vAt));
      float rings = pow(0.5 + 0.5 * sin(away * 6.5 - uTime * 3.2), 7.0) * smoothstep(0.6, 1.1, away);
      float arm = abs(abs(vAt.y) - (0.55 - vAt.x) * 0.36), wake = exp(-arm * arm * 60.0) * step(vAt.x, 0.55) * smoothstep(-5.2, -0.8, vAt.x);
      vec3 sheen = vec3(0.16, 0.19, 0.15) * (rings * 0.55 + wake) * (0.08 + uDay) + vec3(1.0, 0.62, 0.16) * uGold * (0.55 * exp(-away * 0.75) + 0.3 * rings + 0.3 * wake);
      gl_FragColor = vec4(sheen * edge * uUp, 1.0);
    }`,
})
const sparkle = createSparkle(0)
/** Nobody measured the one in the legend: it is bigger than any that lived here. */
const GRAND = 1.75
/** Sparks of gold in the air above its back. */
const motes = () => bulbPoints(range(46, (i): Bulb => { const a = chance(i) * 6.28, r = 0.4 + chance(i + 90) * 1.7; return { at: [Math.cos(a) * r, 0.25 + chance(i + 40) * 1.5, Math.sin(a) * r * 0.8], color: i % 3 ? '#ffcf5a' : '#fff0b0', turn: chance(i + 200), size: 0.34 } }))

/** In daylight an old turtle with a golden back comes up near the tower; after dark it glows and carries the sword of the legend. */
export function GoldenTurtle() {
  const whole = useRef<Group>(null), head = useRef<Group>(null), sword = useRef<Mesh>(null), feet = useRef<(Mesh | null)[]>([]), sheen = useRef<Mesh>(null), sparks = useRef<Points>(null), was = useRef({ up: 0, look: 0 })
  const parts = useMemo(() => buildTurtle(), []), points = useMemo(() => motes(), [])
  useFrame((_, delta) => {
    if (!whole.current || !head.current || !sheen.current || !sparks.current || !sword.current) return
    const time = bayUniforms.uTime.value, swim = turtleAt(time), night = bayUniforms.uNight.value, { up } = swim, before = was.current
    whole.current.visible = up > 0.01
    sheen.current.visible = up > 0.01
    sparks.current.visible = sword.current.visible = night > 0.05 && up > 0.3
    glow.value = 0.06 + 0.8 * night * (0.85 + 0.15 * Math.sin(time * 1.3))
    if (before.up < 0.35 && up >= 0.35 && Math.hypot(playerView.position.x - swim.x, playerView.position.z - swim.z) < 45) playEffect('splash')
    before.up = up
    if (up <= 0.01) return
    before.look += (glance(swim, playerView.position) - before.look) * easeShare(1.6, delta)
    whole.current.position.set(swim.x, -2.2 + 2.0 * up + Math.sin(time * 0.9) * 0.02, swim.z)
    whole.current.rotation.set(Math.sin(time * 0.7) * 0.025, swim.yaw, 0.05 + Math.sin(time * 1.1) * 0.02)
    head.current.rotation.set(0, before.look, 0.22 + Math.sin(time * 0.5) * 0.08)
    // It rows with opposite feet.
    feet.current.forEach((foot, i) => { if (foot) { const side = i % 2 ? -1 : 1, beat = time * 1.5 + (i === 1 || i === 2 ? Math.PI : 0); foot.rotation.set(side * Math.sin(beat) * 0.3, side * (0.35 + Math.cos(beat) * 0.45), 0) } })
    sheen.current.position.set(swim.x, 0.035, swim.z); sheen.current.rotation.set(-Math.PI / 2, 0, swim.yaw)
    water.uniforms.uUp!.value = up
  })
  return (
    <>
      <group ref={whole} scale={GRAND} visible={false}>
        <mesh geometry={parts.shell} material={gold} castShadow /><mesh geometry={parts.belly} material={gold} />
        <group ref={head} position={[0.84, 0.06, 0]}><mesh geometry={parts.head} material={gold} castShadow /><mesh ref={sword} geometry={parts.sword} material={gold} position={[0.56, 0.1, -0.36]} rotation-y={-Math.PI / 2} /></group>
        {[[0.52, 0.42], [0.52, -0.42], [-0.55, 0.36], [-0.55, -0.36]].map(([x, z], i) => <mesh key={i} ref={(foot) => { feet.current[i] = foot }} geometry={i < 2 ? parts.front : parts.back} material={gold} position={[x!, -0.02, z!]} scale={[1, 1, z! > 0 ? 1 : -1]} />)}
        <points ref={sparks} geometry={points} material={sparkle} onBeforeRender={sizeSparkle} visible={false} />
      </group>
      <mesh ref={sheen} material={water} visible={false}><planeGeometry args={[11, 11]} /></mesh>
    </>
  )
}
