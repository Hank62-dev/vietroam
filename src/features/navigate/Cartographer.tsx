import { useThree } from '@react-three/fiber'
import { useEffect } from 'react'
import { BoxGeometry, BufferAttribute, BufferGeometry, CylinderGeometry, DataTexture, DoubleSide, HalfFloatType, InstancedMesh, LinearFilter, Matrix4, Mesh, NearestFilter, OrthographicCamera, Quaternion, Euler, RGBAFormat, Scene, ShaderMaterial, Vector2, Vector3, WebGLRenderTarget, type WebGLRenderer } from 'three'
import { create } from 'zustand'
import { playerView } from '@/entities/player'
import { createPass, passToCanvas } from '@/shared/lib/post'
import type { Edge, Ground, WorldShape } from '@/shared/lib/world'

/** A drawn map, or a piece of it. */
export interface Atlas { picture: HTMLCanvasElement; edge: Edge; /** Pixels for each metre. */ scale: number }
interface Survey { draw: (edge: Edge, pixels: number) => Promise<Atlas>; dispose: () => void }
interface Maps {
  /** Everything within the edge of the place, once it is drawn. */
  atlas: Atlas | null
  /** The surroundings of the player, sharp enough for the round map. */
  near: Atlas | null
  /** Draws any other piece. */
  survey: Survey | null
}
export const useAtlas = create<Maps>(() => ({ atlas: null, near: null, survey: null }))

/** Pixels along the longer side of the whole map, and samples of land and water along each side of any piece. */
const LARGE = 2048, GRID = 300
/** Milliseconds of a frame for the samples. */
const SLICE = 4
/** The piece around the player: metres and pixels along each side, and how far one may walk before the next is drawn. */
const AROUND = { metres: 380, pixels: 1400, stray: 85 }

const LAND = /* glsl */ `
  #define GRID ${GRID.toFixed(1)}
  uniform sampler2D tKind; uniform vec4 uEdge; varying vec3 vAt;
  float hash(vec2 p) { return fract(sin(dot(p, vec2(12.9898, 78.233))) * 43758.5453); }
  float noise(vec2 p) { vec2 i = floor(p), f = fract(p); f = f * f * (3.0 - 2.0 * f); return mix(mix(hash(i), hash(i + vec2(1, 0)), f.x), mix(hash(i + vec2(0, 1)), hash(i + vec2(1, 1)), f.x), f.y); }
  void main() {
    // The samples are coarse; nine of them make a soft shore.
    vec4 kind = vec4(0.0);
    for (int i = -1; i <= 1; i++) for (int k = -1; k <= 1; k++) kind += texture2D(tKind, (vAt.xz - uEdge.xy) * uEdge.zw + vec2(i, k) * 1.1 / GRID) / 9.0;
    vec3 up = normalize(cross(dFdx(vAt), dFdy(vAt))); if (up.y < 0.0) up = -up;
    float shade = clamp(dot(up, normalize(vec3(-0.55, 0.75, -0.45))) / 0.75, 0.35, 1.25), steep = smoothstep(0.86, 0.55, up.y), grain = noise(vAt.xz * 0.045) * 0.6 + noise(vAt.xz * 0.013 + 9.0) * 0.4;
    vec3 land = mix(vec3(0.80, 0.87, 0.66), vec3(0.67, 0.79, 0.53), smoothstep(0.35, 0.75, grain));
    land = mix(land, vec3(0.60, 0.70, 0.52), steep);
    // Beaches reach down to the water, also where nobody would pitch a tent.
    vec2 off = 7.0 * uEdge.zw, uv = (vAt.xz - uEdge.xy) * uEdge.zw;
    float beach = max(max(texture2D(tKind, uv + vec2(off.x, 0.0)).g, texture2D(tKind, uv - vec2(off.x, 0.0)).g), max(texture2D(tKind, uv + vec2(0.0, off.y)).g, texture2D(tKind, uv - vec2(0.0, off.y)).g));
    land = mix(land, vec3(0.96, 0.89, 0.70), smoothstep(0.4, 0.6, max(kind.g, beach * smoothstep(1.9, 1.3, vAt.y))));
    // A line every ten metres up the hills
    float level = vAt.y / 10.0, line = 1.0 - smoothstep(0.0, 1.6, abs(fract(level - 0.5) - 0.5) / max(fwidth(level), 1e-4));
    land *= mix(1.0, shade, 0.62);
    land = mix(land, land * 0.8, line * step(4.0, vAt.y));
    vec3 water = mix(vec3(0.52, 0.77, 0.81), vec3(0.70, 0.88, 0.88), smoothstep(0.0, 0.5, kind.r)) + (noise(vAt.xz * vec2(0.03, 0.12)) - 0.5) * 0.035;
    float dry = smoothstep(0.46, 0.54, kind.r);
    gl_FragColor = vec4(mix(water, land, dry), dry > 0.5 ? 0.2 : 0.1);
  }`
const VERTEX = /* glsl */ `varying vec3 vAt; void main() { vec4 at = modelMatrix * vec4(position, 1.0); vAt = at.xyz; gl_Position = projectionMatrix * viewMatrix * at; }`

/** Dark lines wherever one kind of thing ends and another begins, as a mapmaker draws them. */
const FINISH = /* glsl */ `
  varying vec2 vUv; uniform sampler2D tMap; uniform vec2 uSize;
  void main() {
    vec4 here = texture2D(tMap, vUv); float jump = 0.0, top = here.a;
    for (int i = 0; i < 4; i++) {
      vec2 d = (i == 0 ? vec2(1, 0) : i == 1 ? vec2(-1, 0) : i == 2 ? vec2(0, 1) : vec2(0, -1)) / uSize;
      float other = texture2D(tMap, vUv + d).a; jump = max(jump, abs(other - here.a)); top = max(top, other);
    }
    vec3 line = top > 0.75 ? vec3(0.47, 0.27, 0.19) : top > 0.45 ? vec3(0.70, 0.62, 0.47) : vec3(0.25, 0.52, 0.56);
    vec3 color = mix(here.rgb, line, smoothstep(0.04, 0.09, jump) * (top > 0.75 ? 0.85 : 0.7));
    gl_FragColor = vec4(here.a < 0.05 ? vec3(0.52, 0.77, 0.81) : color, 1.0);
  }`

const meshOf = ({ positions, indices }: Ground, material: ShaderMaterial) => {
  const geometry = new BufferGeometry().setAttribute('position', new BufferAttribute(positions, 3)).setIndex(new BufferAttribute(indices, 1)), mesh = new Mesh(geometry, material)
  mesh.frustumCulled = false
  return mesh
}

const breathe = () => new Promise((resolve) => { setTimeout(resolve, 14) })

/** Puts up everything one can stand on or bump into, to be drawn from straight above. */
function createSurvey(gl: WebGLRenderer, { grounds, paving, blocks }: WorldShape, isLand: (x: number, z: number) => boolean, onSand: (x: number, z: number) => boolean): Survey {
  const scene = new Scene(), kinds = { value: null as DataTexture | null }, frame = { value: [0, 0, 1, 1] }
  const land = new ShaderMaterial({ uniforms: { tKind: kinds, uEdge: frame }, vertexShader: VERTEX, fragmentShader: LAND, side: DoubleSide })
  const plain = (color: string, id: number, instanced = false) => new ShaderMaterial({
    side: DoubleSide, polygonOffset: !instanced, polygonOffsetFactor: -2, polygonOffsetUnits: -4,
    vertexShader: `varying float vUp; void main() { vUp = ${instanced ? 'normal.y' : '1.0'}; gl_Position = projectionMatrix * viewMatrix * ${instanced ? 'instanceMatrix * ' : ''}vec4(position, 1.0); }`,
    fragmentShader: `varying float vUp; void main() { gl_FragColor = vec4(${color} * (vUp > 0.5 ? 1.0 : 0.82), ${id.toFixed(2)}); }`,
  })
  const street = plain('vec3(1.0, 0.975, 0.91)', 0.5), house = plain('vec3(0.93, 0.76, 0.60)', 0.9, true), low = plain('vec3(0.93, 0.87, 0.74)', 0.6, true)
  scene.add(...grounds.map((ground) => meshOf(ground, land)))
  if (paving?.indices.length) scene.add(meshOf(paving, street))
  const turn = new Quaternion(), euler = new Euler(), at = new Vector3(), size = new Vector3(), matrix = new Matrix4()
  for (const shape of ['box', 'cylinder'] as const) for (const tall of [true, false]) {
    // Posts, rails and trunks would only be specks.
    const some = blocks.filter(({ shape: kind, solid, size: [w, h, d] }) => kind === shape && solid !== false && Math.min(w, d) > 0.9 && (h > 1.4) === tall), geometry = shape === 'box' ? new BoxGeometry() : new CylinderGeometry(0.5, 0.5, 1, 20)
    if (!some.length) continue
    const mesh = new InstancedMesh(geometry, tall ? house : low, some.length)
    some.forEach(({ position: [x, y, z], size: [w, h, d], rotation }, i) => mesh.setMatrixAt(i, matrix.compose(at.set(x, y + h / 2, z), turn.setFromEuler(euler.set(...(rotation ?? [0, 0, 0]))), size.set(w, h, shape === 'box' ? d : w))))
    mesh.frustumCulled = false
    scene.add(mesh)
  }

  /** Looks where land, water and sand are, a little at a time. */
  async function sample({ x: [x0, x1], z: [z0, z1] }: Edge) {
    const data = new Uint8Array(GRID * GRID * 4)
    for (let k = 0, until = performance.now() + SLICE; k < GRID; k++) {
      for (let i = 0; i < GRID; i++) {
        const x = x0 + ((i + 0.5) / GRID) * (x1 - x0), z = z0 + ((k + 0.5) / GRID) * (z1 - z0), n = (k * GRID + i) * 4
        data[n] = isLand(x, z) ? 255 : 0
        data[n + 1] = onSand(x, z) ? 255 : 0
      }
      if (performance.now() > until) { await breathe(); until = performance.now() + SLICE }
    }
    const texture = new DataTexture(data, GRID, GRID, RGBAFormat)
    texture.minFilter = texture.magFilter = LinearFilter
    texture.needsUpdate = true
    return texture
  }

  async function draw(edge: Edge, pixels: number): Promise<Atlas> {
    const wide = edge.x[1] - edge.x[0], deep = edge.z[1] - edge.z[0], scale = pixels / Math.max(wide, deep), width = Math.round(wide * scale), height = Math.round(deep * scale), texture = await sample(edge)
    if (gone) throw new Error('The place is gone')
    const camera = new OrthographicCamera(-wide / 2, wide / 2, deep / 2, -deep / 2, 1, 2000)
    camera.position.set((edge.x[0] + edge.x[1]) / 2, 1000, (edge.z[0] + edge.z[1]) / 2)
    camera.rotation.set(-Math.PI / 2, 0, 0)
    camera.updateMatrixWorld()
    kinds.value = texture
    frame.value = [edge.x[0], edge.z[0], 1 / wide, 1 / deep]
    const target = new WebGLRenderTarget(width, height, { type: HalfFloatType, minFilter: NearestFilter, magFilter: NearestFilter }), before = gl.getRenderTarget(), alpha = gl.getClearAlpha()
    gl.setRenderTarget(target)
    gl.setClearAlpha(0)
    gl.clear()
    gl.render(scene, camera)
    gl.setRenderTarget(before)
    gl.setClearAlpha(alpha)
    const finish = createPass({ tMap: { value: target.texture }, uSize: { value: new Vector2(width, height) } }, FINISH)
    try {
      return { picture: await passToCanvas(gl, finish, width, height), edge, scale }
    } finally {
      target.dispose()
      finish.dispose()
      texture.dispose()
    }
  }

  let gone = false, last: Promise<unknown> = Promise.resolve()
  return {
    // One after the other: they share the scene.
    draw(edge, pixels) { const next = last.then(() => draw(edge, pixels)); last = next.catch(() => {}); return next },
    dispose() {
      gone = true
      for (const material of [land, street, house, low]) material.dispose()
      scene.traverse((object) => { if (object instanceof Mesh) (object.geometry as BufferGeometry).dispose() })
    },
  }
}

/** Draws the map of the place while the player takes the first steps, and keeps a sharper piece of it around them. */
export function Cartographer({ shape, isLand, onSand }: { shape: WorldShape; isLand: (x: number, z: number) => boolean; onSand: (x: number, z: number) => boolean }) {
  const gl = useThree((state) => state.gl)
  useEffect(() => {
    const { edge } = shape
    if (!edge) return
    const survey = createSurvey(gl, shape, isLand, onSand), wide = edge.x[1] - edge.x[0], deep = edge.z[1] - edge.z[0]
    let busy = true, alive = true
    const done = (maps: Partial<Maps>) => { if (alive) useAtlas.setState(maps) }, fail = (error: unknown) => { if (alive) console.warn('Could not draw the map', error) }
    const around = async () => {
      const { x, z } = playerView.position, half = AROUND.metres / 2, { near } = useAtlas.getState()
      if (busy || (near && Math.max(Math.abs((near.edge.x[0] + near.edge.x[1]) / 2 - x), Math.abs((near.edge.z[0] + near.edge.z[1]) / 2 - z)) < AROUND.stray)) return
      busy = true
      await survey.draw({ x: [x - half, x + half], z: [z - half, z + half] }, AROUND.pixels).then((near) => done({ near }), fail)
      busy = false
    }
    void survey.draw(edge, LARGE).then((atlas) => done({ atlas, survey }), fail).then(() => {
      // A small place is sharp enough as it is.
      busy = LARGE / Math.max(wide, deep) > (AROUND.pixels / AROUND.metres) * 0.8
      if (!busy) void around()
    })
    const timer = setInterval(() => void around(), 1500)
    return () => { alive = false; clearInterval(timer); survey.dispose(); useAtlas.setState({ atlas: null, near: null, survey: null }) }
  }, [gl, shape, isLand, onSand])
  return null
}
