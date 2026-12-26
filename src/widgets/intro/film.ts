import { clamp } from '@/shared/lib/math'
import type { Shot } from './shots'

/** Grid on which the dust lies that the player wipes off. */
const DUST_WIDTH = 256, DUST_HEIGHT = 144

const VERTEX = /* glsl */ `#version 300 es
in vec2 at; out vec2 vScreen;
void main() { vScreen = at * 0.5 + 0.5; gl_Position = vec4(at, 0.0, 1.0); }`

const FRAGMENT = /* glsl */ `#version 300 es
precision highp float;
in vec2 vScreen; out vec4 outColor;
uniform sampler2D uPicture, uDepth, uBefore, uBeforeDepth, uWiped, uBlank, uOrder;
/** Middle and size of the part of the picture that is seen, and the side step of the eye. */
uniform vec4 uWindow, uBeforeWindow; uniform vec2 uStep, uBeforeStep;
uniform float uMix, uTime, uDust, uGlow, uDark, uAspect;
/** How far the ink has come, 0 to 1. Beyond 1 there is nothing to be written. uSweep is 1 where a brush goes across instead of a pen. */
uniform float uInk, uSweep;
/** 1 where the browser hands over a film upside down, for the picture and for the one before. */
uniform vec2 uUpside;
vec2 upright(vec2 at, float upside) { return vec2(at.x, mix(at.y, 1.0 - at.y, upside)); }

float hash(vec2 p) { return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453); }
float noise(vec2 p) { vec2 i = floor(p), f = fract(p); f = f * f * (3.0 - 2.0 * f); return mix(mix(hash(i), hash(i + vec2(1, 0)), f.x), mix(hash(i + vec2(0, 1)), hash(i + vec2(1, 1)), f.x), f.y); }

/** Walks along the ray until it meets what is in the picture, so that near things pass before those behind them. */
vec2 meet(sampler2D depth, vec4 window, vec2 side) {
  vec2 at = window.xy + (vScreen - 0.5) * window.zw;
  float level = 1.0; vec2 hit = at;
  for (int i = 0; i < 20; i++) {
    hit = at + side * (level - 0.5);
    if (texture(depth, hit).r >= level) break;
    level -= 0.05;
  }
  return hit;
}

/** Specks that drift through the sun. They light up only where the picture is bright. */
float motes(vec2 at) {
  float sum = 0.0;
  for (int k = 0; k < 3; k++) {
    float size = 9.0 + float(k) * 8.0;
    vec2 p = vec2(at.x * uAspect, at.y) * size + vec2(uTime * (0.09 + 0.03 * float(k)), -uTime * (0.05 + 0.04 * float(k)) + float(k) * 7.3), cell = floor(p);
    float seed = hash(cell + float(k) * 17.0);
    vec2 spot = 0.5 + 0.34 * vec2(sin(uTime * (0.4 + seed) + seed * 40.0), cos(uTime * (0.3 + seed * 0.7) + seed * 23.0));
    float away = length(fract(p) - spot), round = 0.018 + 0.045 * hash(cell + 3.1) * hash(cell + 9.7);
    sum += step(0.62, seed) * smoothstep(round, round * 0.25, away) * (0.55 + 0.45 * sin(uTime * (1.0 + seed * 2.0) + seed * 60.0));
  }
  return sum;
}

void main() {
  vec2 hit = meet(uDepth, uWindow, uStep);
  vec2 seen = upright(hit, uUpside.x);
  vec3 color = texture(uPicture, seen).rgb, light = textureLod(uPicture, seen, 5.0).rgb;
  if (uInk <= 1.0) {
    float order = uSweep > 0.5 ? 0.06 + 0.86 * vScreen.x + 0.16 * (noise(vScreen * vec2(5.0, 9.0)) - 0.5) + 0.05 * noise(vScreen * vec2(60.0, 34.0)) : texture(uOrder, hit).r, edge = uSweep > 0.5 ? 0.035 : 0.006;
    float there = 1.0 - smoothstep(uInk - edge, uInk + edge, order);
    // Colour is darker where it is still wet.
    color = mix(texture(uBlank, hit).rgb, color, there) * (1.0 - 0.16 * uSweep * there * smoothstep(uInk - 0.09, uInk, order));
  }
  if (uDust > 0.0) {
    float lying = uDust * (1.0 - texture(uWiped, hit).r) * (0.62 + 0.38 * noise(hit * vec2(90.0, 50.0)) + 0.25 * (noise(hit * vec2(620.0, 350.0)) - 0.5));
    color = mix(color, vec3(0.60, 0.50, 0.38) * (0.16 + 1.5 * dot(light, vec3(0.4))), clamp(lying, 0.0, 1.0) * 0.86);
  }
  if (uMix < 1.0) {
    vec2 other = upright(meet(uBeforeDepth, uBeforeWindow, uBeforeStep), uUpside.y);
    color = mix(texture(uBefore, other).rgb, color, uMix);
    light = mix(textureLod(uBefore, other, 5.0).rgb, light, uMix);
  }
  color += vec3(1.0, 0.82, 0.55) * motes(vScreen) * smoothstep(0.16, 0.6, dot(light, vec3(0.36))) * 0.6;
  // Like film: a little grain, and light that is never quite still.
  color *= 1.0 + 0.012 * sin(uTime * 7.3) * sin(uTime * 3.1);
  color += (hash(vScreen * 913.7 + fract(uTime * 7.0)) - 0.5) * 0.028;
  color *= 1.0 - 0.34 * smoothstep(0.35, 0.95, length((vScreen - 0.5) * vec2(1.0, 0.85)) * 1.25);
  // At the end the red circle opens into the light over the sea.
  float open = uGlow * 1.9 - length((vScreen - 0.5) * vec2(uAspect, 1.0));
  color = mix(color, vec3(1.0, 0.956, 0.86), smoothstep(-0.55, 0.35, open) * step(0.0001, uGlow));
  outColor = vec4(color * (1.0 - uDark), 1.0);
}`

interface Loaded { picture: WebGLTexture; depth: WebGLTexture; blank: WebGLTexture; order: WebGLTexture; film: HTMLVideoElement | null; size: readonly [number, number]; playing: boolean; /** Whether the film lies upside down on the graphics card; null until its first frame is there. */ upside: boolean | null }

/** What one moment looks like. */
export interface Moment { shot: number; /** Share of the shot that has passed. */ share: number; before: { shot: number; share: number } | null; mix: number; /** Share of the ink that is on the page. */ ink: number; dust: number; glow: number; dark: number; calm: boolean }

export type Film = Awaited<ReturnType<typeof createFilm>>

const loadPicture = async (src: string) => { const image = new Image(); image.src = src; await image.decode(); return image }
/** A moving picture, or nothing where the browser cannot play it: then the still one is shown. */
const loadFilm = (src: string) => new Promise<HTMLVideoElement | null>((done) => {
  const film = document.createElement('video')
  Object.assign(film, { muted: true, playsInline: true, preload: 'auto', src })
  if (!film.canPlayType('video/mp4; codecs="avc1.640028"')) return done(null)
  film.addEventListener('canplaythrough', () => done(film), { once: true })
  film.addEventListener('error', () => done(null), { once: true })
  setTimeout(() => done(film.readyState >= 2 ? film : null), 8000)
  film.load()
})

/** Shows moving pictures, and moves an eye through still ones that know how far away everything in them is. */
export async function createFilm(canvas: HTMLCanvasElement, shots: readonly Shot[], signal: AbortSignal) {
  const rolls = await Promise.all(shots.map(async ({ picture, depth, ink, film }) => {
    const [image, far, blank, order, moving] = await Promise.all([loadPicture(picture), depth && loadPicture(depth), ink && loadPicture(ink.blank), ink?.order && loadPicture(ink.order), film ? loadFilm(film) : null])
    return { image, far, blank, order, moving }
  }))
  // The same canvas may be asked twice for a film. Only the last one may touch it.
  signal.throwIfAborted()
  const gl = canvas.getContext('webgl2', { antialias: false, alpha: false })
  if (!gl) throw new Error('No second picture on this device')
  const program = gl.createProgram()
  for (const [kind, source] of [[gl.VERTEX_SHADER, VERTEX], [gl.FRAGMENT_SHADER, FRAGMENT]] as const) {
    const shader = gl.createShader(kind)!
    gl.shaderSource(shader, source)
    gl.compileShader(shader)
    if (!gl.getShaderParameter(shader, gl.COMPILE_STATUS) && !gl.isContextLost()) throw new Error(gl.getShaderInfoLog(shader) ?? 'shader')
    gl.attachShader(program, shader)
  }
  gl.linkProgram(program)
  gl.useProgram(program)
  gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer())
  gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW)
  gl.enableVertexAttribArray(gl.getAttribLocation(program, 'at'))
  gl.vertexAttribPointer(gl.getAttribLocation(program, 'at'), 2, gl.FLOAT, false, 0, 0)
  gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL, true)

  const texture = (source: TexImageSource | null, small: boolean) => {
    const made = gl.createTexture()
    gl.bindTexture(gl.TEXTURE_2D, made)
    if (source) gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, source)
    else gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, 1, 1, 0, gl.RGBA, gl.UNSIGNED_BYTE, new Uint8Array([255, 255, 255, 255]))
    for (const side of [gl.TEXTURE_WRAP_S, gl.TEXTURE_WRAP_T]) gl.texParameteri(gl.TEXTURE_2D, side, gl.CLAMP_TO_EDGE)
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, small ? gl.LINEAR_MIPMAP_LINEAR : gl.LINEAR)
    if (small) gl.generateMipmap(gl.TEXTURE_2D)
    return made
  }
  const white = texture(null, false)
  const loaded = rolls.map(({ image, far, blank, order, moving }): Loaded => ({
    picture: texture(image, true), depth: far ? texture(far, false) : white, blank: blank ? texture(blank, true) : white, order: order ? texture(order, false) : white, film: moving, size: [image.naturalWidth, image.naturalHeight], playing: false, upside: null,
  }))
  const cloth = document.createElement('canvas'), wipe = cloth.getContext('2d')!
  cloth.width = DUST_WIDTH; cloth.height = DUST_HEIGHT
  wipe.fillRect(0, 0, DUST_WIDTH, DUST_HEIGHT)
  const wiped = texture(cloth, false)
  let changed = false
  const at = (name: string) => gl.getUniformLocation(program, name), places = Object.fromEntries(['uPicture', 'uDepth', 'uBefore', 'uBeforeDepth', 'uWiped', 'uBlank', 'uOrder', 'uWindow', 'uBeforeWindow', 'uStep', 'uBeforeStep', 'uMix', 'uTime', 'uDust', 'uGlow', 'uDark', 'uAspect', 'uInk', 'uSweep', 'uUpside'].map((name) => [name, at(name)]))
  for (const [i, name] of ['uPicture', 'uDepth', 'uBefore', 'uBeforeDepth', 'uWiped', 'uBlank', 'uOrder'].entries()) gl.uniform1i(places[name]!, i)

  /** The part of the picture that is seen: middle and size, as shares of the picture. */
  function frame(index: number, share: number, calm: boolean): [number, number, number, number] {
    const { size: [across, up] } = loaded[index]!, wide = canvas.width / canvas.height / (across / up)
    const { tall, late } = shots[index]!, [from, to] = (wide < 0.45 && tall) || [shots[index]!.from, shots[index]!.to], eased = share * share * (3 - 2 * share), soft = calm ? 1 : late ? eased * eased : eased, mixOf = (k: 0 | 1 | 2) => from[k] + (to[k] - from[k]) * soft
    const zoom = mixOf(2), w = Math.min(wide, 1) / zoom, h = Math.min(1 / wide, 1) / zoom
    return [clamp(mixOf(0), w / 2, 1 - w / 2), clamp(1 - mixOf(1), h / 2, 1 - h / 2), w, h]
  }
  const step = (index: number, share: number, calm: boolean): [number, number] => { const { drift: [x, y] = [0, 0], level } = shots[index]!, away = share - (level === 'start' ? 0 : level === 'end' ? 1 : 0.5); return calm ? [0, 0] : [x * away, y * away] }
  const bind = (unit: number, what: WebGLTexture) => { gl.activeTexture(gl.TEXTURE0 + unit); gl.bindTexture(gl.TEXTURE_2D, what) }
  /** Some browsers forget to turn a film over on its way to the graphics card. So its first frame is compared with what the page itself draws of it. */
  function isUpside(film: HTMLVideoElement, there: WebGLTexture): boolean | null {
    const LEVEL = 5, w = Math.max(film.videoWidth >> LEVEL, 1), h = Math.max(film.videoHeight >> LEVEL, 1), sheet = document.createElement('canvas'), pen = sheet.getContext('2d', { willReadFrequently: true })
    if (!pen) return null
    sheet.width = w; sheet.height = h
    pen.drawImage(film, 0, 0, w, h)
    const drawn = pen.getImageData(0, 0, w, h).data, sent = new Uint8Array(w * h * 4), frame = gl!.createFramebuffer()
    gl!.bindFramebuffer(gl!.FRAMEBUFFER, frame)
    gl!.framebufferTexture2D(gl!.FRAMEBUFFER, gl!.COLOR_ATTACHMENT0, gl!.TEXTURE_2D, there, LEVEL)
    const readable = gl!.checkFramebufferStatus(gl!.FRAMEBUFFER) === gl!.FRAMEBUFFER_COMPLETE
    if (readable) gl!.readPixels(0, 0, w, h, gl!.RGBA, gl!.UNSIGNED_BYTE, sent)
    gl!.bindFramebuffer(gl!.FRAMEBUFFER, null)
    gl!.deleteFramebuffer(frame)
    if (!readable) return false
    let straight = 0, turned = 0
    for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
      const here = drawn[(y * w + x) * 4 + 1]!
      // The first row on the card is the lowest one of an upright picture.
      straight += Math.abs(here - sent[((h - 1 - y) * w + x) * 4 + 1]!); turned += Math.abs(here - sent[(y * w + x) * 4 + 1]!)
    }
    return turned < straight
  }
  /** The frame of a moving picture that is on now. Its last one stays. */
  function roll(one: Loaded) {
    const { film } = one
    if (!film) return
    if (!one.playing) { one.playing = true; film.currentTime = 0; film.play().catch(() => { one.film = null }) }
    if (film.readyState < 2) return
    gl!.activeTexture(gl!.TEXTURE0)
    gl!.bindTexture(gl!.TEXTURE_2D, one.picture)
    gl!.texImage2D(gl!.TEXTURE_2D, 0, gl!.RGBA, gl!.RGBA, gl!.UNSIGNED_BYTE, film)
    gl!.generateMipmap(gl!.TEXTURE_2D)
    one.upside ??= isUpside(film, one.picture)
  }
  let last: [number, number, number, number] = [0.5, 0.5, 1, 1]

  return {
    draw({ shot, share, before, mix, ink, dust, glow, dark, calm }: Moment, time: number) {
      const sharp = Math.min(devicePixelRatio, 1.5), width = Math.round(canvas.clientWidth * sharp), height = Math.round(canvas.clientHeight * sharp)
      if (canvas.width !== width || canvas.height !== height) { canvas.width = width; canvas.height = height }
      gl.viewport(0, 0, width, height)
      const old = before ?? { shot, share }
      const now = loaded[shot]!, { ink: written } = shots[shot]!
      roll(now)
      bind(0, now.picture); bind(1, now.depth); bind(5, now.blank); bind(6, now.order); bind(2, loaded[old.shot]!.picture); bind(3, loaded[old.shot]!.depth); bind(4, wiped)
      if (changed) { bind(4, wiped); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, cloth); changed = false }
      last = frame(shot, share, calm)
      gl.uniform4f(places.uWindow!, ...last); gl.uniform4f(places.uBeforeWindow!, ...frame(old.shot, old.share, calm))
      gl.uniform2f(places.uStep!, ...step(shot, share, calm)); gl.uniform2f(places.uBeforeStep!, ...step(old.shot, old.share, calm))
      gl.uniform2f(places.uUpside!, now.upside ? 1 : 0, loaded[old.shot]!.upside ? 1 : 0)
      for (const [name, value] of [['uMix', before ? mix : 1], ['uTime', calm ? 0 : time], ['uDust', dust], ['uGlow', glow], ['uDark', dark], ['uAspect', width / height], ['uInk', written ? ink : 2], ['uSweep', written && !written.order ? 1 : 0]] as const) gl.uniform1f(places[name]!, value)
      gl.drawArrays(gl.TRIANGLES, 0, 3)
    },
    /** Wipes along a line between two points of the canvas, given as shares of it from the top left. */
    wipe(from: [number, number], to: [number, number]) {
      const spot = ([x, y]: [number, number]): [number, number] => [(last[0] + (x - 0.5) * last[2]) * DUST_WIDTH, (1 - (last[1] + (0.5 - y) * last[3])) * DUST_HEIGHT]
      wipe.strokeStyle = 'rgb(255 255 255 / 0.5)'
      wipe.lineCap = 'round'
      wipe.filter = 'blur(3px)'
      wipe.lineWidth = 0.13 * last[3] * DUST_HEIGHT * 1.6
      wipe.beginPath(); wipe.moveTo(...spot(from)); wipe.lineTo(...spot(to)); wipe.stroke()
      changed = true
    },
    /** How much of the cover is clean, 0 to 1. */
    clean([x0, y0, x1, y1]: readonly [number, number, number, number]) {
      const { data } = wipe.getImageData(x0 * DUST_WIDTH, y0 * DUST_HEIGHT, (x1 - x0) * DUST_WIDTH, (y1 - y0) * DUST_HEIGHT)
      let sum = 0
      for (let i = 0; i < data.length; i += 4) sum += data[i]!
      return sum / 255 / (data.length / 4)
    },
    dispose() { for (const { picture, depth, blank, order, film } of loaded) { for (const one of [picture, depth, blank, order]) gl.deleteTexture(one); film?.pause(); film?.removeAttribute('src') } gl.deleteTexture(wiped); gl.deleteProgram(program) },
  }
}
