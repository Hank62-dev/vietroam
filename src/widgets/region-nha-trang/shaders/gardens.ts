import { AdditiveBlending, DoubleSide, ShaderMaterial } from 'three'
import { DOOR, POND, RISE, SILL } from '../lib/gardens'
import { bayUniforms, commonGlsl } from '@/shared/nature/shaders/common'

const vertexShader = 'varying vec3 vAt, vWorld; varying vec2 vUv; void main() { vAt = position; vUv = uv; vec4 at = modelMatrix * vec4(position, 1.0); vWorld = at.xyz; gl_Position = projectionMatrix * viewMatrix * at; }'
/** What a white thing in there looks like: daylight through the glass, warm lamps at night. */
const light = 'vec3 lit = uAmbient * 0.9 + uSunColor * max(uSun.y, 0.0) * 0.45 + vec3(0.42, 0.30, 0.17) * uNight;'

/** Panes that mirror the sky at a slant and are clear from the front. The door is cut out. */
export const createHouseGlass = (radius: number) => new ShaderMaterial({
  uniforms: { ...bayUniforms, uRadius: { value: radius }, uCloudy: { value: 0 } }, transparent: true, depthWrite: false, side: DoubleSide,
  vertexShader: 'varying vec3 vAt, vWorld; void main() { vAt = position; vec4 at = modelMatrix * vec4(position, 1.0); vWorld = at.xyz; gl_Position = projectionMatrix * viewMatrix * at; }',
  fragmentShader: /* glsl */ `varying vec3 vAt, vWorld; uniform float uRadius, uCloudy; ${commonGlsl}
    void main() {
      if (vAt.z > 0.0 && abs(vAt.x) < ${(DOOR.half + 0.1).toFixed(2)} && vAt.y < ${(DOOR.high + 0.12).toFixed(2)}) discard;
      vec3 normal = normalize(vec3(vAt.x, (vAt.y - ${SILL}) / ${(RISE * RISE).toFixed(4)}, vAt.z)), toEye = normalize(cameraPosition - vWorld);
      bool within = dot(normal, toEye) < 0.0; if (within) normal = -normal;
      // Each pane sits a little differently in its frame.
      vec2 cell = floor(vec2(atan(vAt.x, vAt.z) / 6.2832 * 18.0, asin(clamp((vAt.y - ${SILL}) / (uRadius * ${RISE}), 0.0, 1.0)) / 1.57 / 0.21));
      normal = normalize(normal + (vec3(hash(cell), hash(cell + 3.0), hash(cell + 7.0)) - 0.5) * 0.07);
      float facing = max(dot(normal, toEye), 0.0), mirror = 0.05 + 0.95 * pow(1.0 - facing, 5.0);
      vec3 back = reflect(-toEye, normal), sky = skyColor(vec3(back.x, abs(back.y), back.z)), sun = uSunColor * 5.0 * pow(max(dot(back, uSun), 0.0), 900.0) * uDay;
      float alpha = clamp(mirror * (within ? 0.5 : 1.0) + 0.05, 0.0, 1.0);
      vec3 color = mix(vec3(0.62, 0.80, 0.78) * (uAmbient + uSunColor * 0.2), sky, clamp(mirror * 1.6 + 0.2, 0.0, 1.0)) + sun;
      // From far away the panes close, and hide that the garden is no longer there.
      vec3 shut = mix(vec3(0.16, 0.24, 0.17), vec3(0.45, 0.58, 0.56), smoothstep(1.0, uRadius * 0.75, vAt.y)) * (uAmbient + uSunColor * max(dot(normal, uSun), 0.0) * 0.4) + uNight * vec3(0.30, 0.25, 0.14) + sky * mirror;
      gl_FragColor = vec4(mix(color, shut, uCloudy), mix(alpha, 1.0, uCloudy));
    }`,
})

/** Dark, clear water with golden and white carp in it. Rings run out from where the fall comes down. */
export const pondMaterial = new ShaderMaterial({
  uniforms: bayUniforms, vertexShader,
  fragmentShader: /* glsl */ `varying vec3 vAt, vWorld; varying vec2 vUv; ${commonGlsl}
    uniform sampler2D uFoam;
    float carp(vec2 p, float bend) { p.x += bend * p.y * p.y * 3.0; float body = length(p * vec2(5.2, 1.0) - vec2(0.0, clamp(p.y, -0.16, 0.14))) - 0.12 - 0.12 * p.y; float tail = max(abs(p.x) - (-(p.y) - 0.26) * 0.55, max(-p.y - 0.46, p.y + 0.24)); return min(body, tail * 3.0); }
    void main() {
      ${light}
      vec2 at = vAt.xz - vec2(0.0, ${POND.z.toFixed(1)}), fall = at - vec2(0.0, -2.7);
      float away = length(fall), t = uTime, ring = sin(away * 9.0 - t * 7.0) * exp(-away * 0.75) * 0.22;
      vec2 slope = normalize(fall + 0.001) * ring + (vec2(noise(at * 2.6 + t * 0.35), noise(at * 2.6 - t * 0.3 + 8.0)) - 0.5) * 0.10;
      vec2 below = at + slope * 0.7;
      float stones = noise(below * 5.0) * 0.6 + noise(below * 13.0) * 0.4;
      vec3 color = mix(vec3(0.030, 0.060, 0.045), vec3(0.17, 0.17, 0.11), smoothstep(0.35, 0.95, stones) * smoothstep(1.4, 3.4, length(at)));
      color *= 1.0 + 1.1 * texture(uFoam, below * 0.3 + t * 0.01).g;
      for (float i = 0.0; i < 9.0; i++) {
        float turn = t * (0.16 + 0.05 * hash(vec2(i, 2.0))) * (mod(i, 2.0) < 0.5 ? 1.0 : -1.0) + i * 2.4, r = 1.0 + 1.75 * hash(vec2(i, 5.0)) + 0.25 * sin(t * 0.3 + i);
        vec2 place = vec2(sin(turn), cos(turn)) * r * vec2(1.0, 0.88), way = (mod(i, 2.0) < 0.5 ? 1.0 : -1.0) * vec2(cos(turn), -sin(turn)), to = below - place;
        vec2 p = vec2(dot(to, vec2(way.y, -way.x)), dot(to, way)) / (0.95 + 0.5 * hash(vec2(i, 9.0)));
        float dim = 0.55 * smoothstep(0.03, -0.06, carp(p + vec2(0.05, 0.05), 0.0));
        color *= 1.0 - dim;
        float body = smoothstep(0.025, -0.02, carp(p, 0.35 * sin(t * 4.0 + i * 2.0 + p.y * 5.0)));
        vec3 paint = mix(vec3(0.95, 0.90, 0.82), vec3(1.0, 0.24, 0.03), smoothstep(0.42, 0.52, noise(p * 7.0 + i * 13.0) + (mod(i, 3.0) < 0.5 ? 0.35 : -0.05)));
        color = mix(color, paint * 0.85, body);
      }
      vec3 toEye = normalize(cameraPosition - vWorld), normal = normalize(vec3(-slope.x, 1.0, -slope.y)), back = reflect(-toEye, normal);
      float mirror = 0.03 + 0.97 * pow(1.0 - max(dot(normal, toEye), 0.0), 5.0), froth = smoothstep(0.45, 0.8, noise(fall * 7.0 - t * 1.6) + 0.75 * exp(-away * 1.7));
      color = color * lit + skyColor(vec3(back.x, abs(back.y), back.z)) * mirror * 0.65 + vec3(0.85, 0.92, 0.95) * lit * froth * 0.8 * smoothstep(1.7, 0.2, away);
      gl_FragColor = vec4(color, 1.0);
    }`,
})

export const waterfallMaterial = new ShaderMaterial({
  uniforms: bayUniforms, transparent: true, depthWrite: false, side: DoubleSide, vertexShader,
  fragmentShader: /* glsl */ `varying vec3 vAt, vWorld; varying vec2 vUv; ${commonGlsl}
    void main() {
      ${light}
      float down = 1.0 - vUv.y, x = vUv.x * 1.9, run = sqrt(down + 0.05) * 3.2 - uTime * 1.5;
      float threads = noise(vec2(x * 15.0, run * 2.2)) * 0.6 + noise(vec2(x * 38.0, run * 4.5)) * 0.4, sheets_ = noise(vec2(x * 4.0, run * 1.1 + 20.0));
      float white = smoothstep(0.35, 0.85, threads * 0.75 + sheets_ * 0.45 + down * 0.18), edge = smoothstep(0.0, 0.09, vUv.x - 0.07 * noise(vec2(run * 2.0, 1.0))) * smoothstep(1.0, 0.91, vUv.x + 0.07 * noise(vec2(run * 2.0, 5.0)));
      gl_FragColor = vec4(mix(vec3(0.42, 0.62, 0.62), vec3(1.0), white) * lit * 1.05, edge * mix(0.34, 0.94, white));
    }`,
})

/** Butterflies: two wings that clap, on a crooked way around their flower. Everything happens on the graphics card. */
export const butterflyMaterial = new ShaderMaterial({
  uniforms: bayUniforms, side: DoubleSide,
  vertexShader: /* glsl */ `attribute vec4 home, kind; attribute vec3 tint; uniform float uTime; varying vec2 vWing; varying vec3 vTint;
    vec3 way(float t) { return vec3(sin(t * 0.61 + kind.y) + 0.45 * sin(t * 1.53 + kind.y * 2.0), 0.42 * sin(t * 0.83 + kind.y * 3.0) + 0.12 * sin(t * 3.1), cos(t * 0.47 + kind.y * 1.7) + 0.45 * cos(t * 1.31)) * home.w; }
    void main() {
      float t = uTime * 0.75 + kind.y, glide = smoothstep(0.35, 0.8, sin(uTime * 0.5 + kind.y * 5.0)), flap = mix(sin(uTime * 17.0 + kind.y * 9.0) * 0.95 + 0.25, 0.35, glide);
      vec3 here = way(t), ahead = normalize(way(t + 0.12) - here + vec3(0.0001, 0.0, 0.0)); ahead.y *= 0.4; ahead = normalize(ahead);
      vec3 side = normalize(cross(vec3(0.0, 1.0, 0.0), ahead)), up = cross(ahead, side);
      vec3 p = side * position.x * cos(flap) + up * abs(position.x) * sin(flap) + ahead * position.z;
      vWing = position.xz; vTint = tint;
      gl_Position = projectionMatrix * modelViewMatrix * vec4(home.xyz + here + p * kind.x, 1.0);
    }`,
  fragmentShader: /* glsl */ `varying vec2 vWing; varying vec3 vTint; ${commonGlsl}
    void main() {
      vec2 p = vec2(abs(vWing.x), vWing.y); ${light}
      vec2 fore = (p - vec2(0.52, 0.30)) * mat2(0.85, 0.52, -0.52, 0.85), hind = p - vec2(0.36, -0.36);
      float a = length(fore / vec2(0.55, 0.36)), b = length(hind / vec2(0.37, 0.42)), wing = min(a, b), body = max(abs(vWing.x) - 0.045, abs(vWing.y) - 0.42);
      if (wing > 1.0 && body > 0.0) discard;
      float veins = smoothstep(0.86, 0.97, abs(sin(atan(p.y - 0.02, p.x) * 11.0))) * 0.55, rim = smoothstep(0.72, 0.84, wing), dots = rim * smoothstep(0.35, 0.6, sin(atan(p.y, p.x) * 24.0)) * smoothstep(0.99, 0.9, wing);
      vec3 color = mix(vTint, vTint * 0.35, veins); color = mix(color, vec3(0.03, 0.025, 0.03), rim); color = mix(color, vec3(0.95), dots * 0.8); if (body < 0.0) color = vec3(0.05, 0.04, 0.035);
      gl_FragColor = vec4(color * lit * 1.15, 1.0);
    }`,
})

/** Mist above the foot of the fall. */
export const mistMaterial = new ShaderMaterial({
  uniforms: bayUniforms, transparent: true, depthWrite: false, blending: AdditiveBlending, vertexShader,
  fragmentShader: /* glsl */ `varying vec3 vAt, vWorld; varying vec2 vUv; ${commonGlsl}
    void main() { ${light} vec2 p = vUv * 2.0 - 1.0; float puff = noise(vUv * 5.0 - vec2(0.0, uTime * 0.5)) * noise(vUv * 11.0 + vec2(uTime * 0.2, -uTime * 0.9)); gl_FragColor = vec4(lit * puff * 0.55 * smoothstep(1.0, 0.1, length(p)), 1.0); }`,
})
