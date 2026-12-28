import { DoubleSide, ShaderMaterial } from 'three'
import { bayUniforms, commonGlsl } from './common'

/** Thin things high up: lit from above, and glowing a little where the sun comes through. */
const fragmentShader = /* glsl */ `
  varying vec3 vAir, vPaint; varying float vThin; ${commonGlsl}
  void main() {
    vec3 normal = normalize(cross(dFdx(vAir), dFdy(vAir))), toEye = cameraPosition - vAir;
    if (dot(normal, toEye) < 0.0) normal = -normal;
    float sun = dot(normal, uSun), through = max(-sun, 0.0) * vThin;
    vec3 color = vPaint * (uAmbient * (0.72 + 0.28 * normal.y) + uSunColor * (max(sun, 0.0) + through) * step(0.0, uSun.y));
    gl_FragColor = vec4(throughAir(color, vAir - cameraPosition, distance(vAir, cameraPosition)), 1.0);
  }
`

/**
 * A flock in one go. `orbit` is the middle of a round and its radius, `way` holds phase, turns per second (backwards if negative), size, and how much it beats its wings:
 * 1 all the time, 0 hardly ever. They sleep at night and hide from the rain.
 * They leave no depth behind, or the pencil would draw an outline around each of them and turn white birds black.
 */
export const birdMaterial = new ShaderMaterial({
  uniforms: bayUniforms, side: DoubleSide, depthWrite: false,
  vertexShader: /* glsl */ `
    attribute vec3 color; attribute float beat; attribute vec4 orbit, way;
    uniform float uTime, uDay, uRain; varying vec3 vAir, vPaint; varying float vThin;
    vec3 placeAt(float turn) {
      float r = orbit.w * (1.0 + 0.16 * sin(turn * 2.0 + way.x * 3.0));
      return orbit.xyz + vec3(cos(turn) * r, orbit.w * 0.05 * sin(turn * 3.0 + way.x * 5.0) + 0.5 * sin(uTime * 0.6 + way.x * 9.0), sin(turn) * r * (0.72 + 0.2 * sin(way.x * 7.0)));
    }
    void main() {
      float turn = way.x + uTime * way.y * 6.2831853, sign_ = way.y < 0.0 ? -1.0 : 1.0;
      vec3 at = placeAt(turn), ahead = normalize(placeAt(turn + 0.02 * sign_) - at), right = normalize(cross(ahead, vec3(0.0, 1.0, 0.0))), up = cross(right, ahead);
      // Now and then a few strokes, then the wings are held out again.
      float busy = mix(smoothstep(0.55, 0.8, sin(uTime * 0.33 + way.x * 11.0)), 1.0, way.w), stroke = sin(uTime * (9.0 / (0.35 + way.z)) + way.x * 17.0);
      vec3 p = position;
      float lift = mix(0.17, 0.55 * stroke + 0.1, busy) * beat;
      p.y += lift; p.x *= 1.0 - 0.3 * lift * lift; p.z += 0.08 * beat * busy * cos(uTime * (9.0 / (0.35 + way.z)) + way.x * 17.0);
      // It leans into the turn.
      float lean = 0.32 * sign_ * (1.0 - 0.6 * way.w), c = cos(lean), s = sin(lean); p.xy = mat2(c, s, -s, c) * p.xy;
      float awake = smoothstep(0.06, 0.3, uDay) * smoothstep(0.7, 0.2, uRain);
      vAir = at + (right * p.x + up * p.y - ahead * p.z) * way.z * awake;
      vPaint = color; vThin = 0.35 * beat;
      gl_Position = projectionMatrix * viewMatrix * vec4(vAir, 1.0);
    }`,
  fragmentShader,
})

/**
 * Kites and their strings. `hand` is where one is held, `fly` where it stands in the wind from there, and its size.
 * A string is a ribbon that always faces the eye; `cord` runs from 0 at the hand to 1 at the kite, and is -1 on the kite itself.
 */
export const kiteMaterial = new ShaderMaterial({
  uniforms: bayUniforms, side: DoubleSide,
  vertexShader: /* glsl */ `
    attribute vec3 color, hand; attribute float beat, cord; attribute vec4 fly;
    uniform float uTime; varying vec3 vAir, vPaint; varying float vThin;
    void main() {
      float own = hand.x * 1.7 + hand.z, t = uTime * 0.5 + own;
      vec3 away = fly.xyz + vec3(1.6 * sin(t) + 0.7 * sin(t * 2.3), 1.1 * sin(t * 1.4 + 1.0), 1.6 * cos(t * 0.8)), at = hand + away, out_ = normalize(vec3(away.x, 0.0, away.z)), right = vec3(-out_.z, 0.0, out_.x);
      if (cord < -0.5) {
        vec3 p = position;
        p.x += beat * 0.24 * sin(uTime * 4.0 - beat * 7.0 + own); p.z += beat * (0.9 + 0.2 * sin(uTime * 3.1 - beat * 5.0));
        float roll = 0.16 * sin(t * 1.7), c = cos(roll), s = sin(roll); p.xy = mat2(c, s, -s, c) * p.xy;
        // Its face looks down at whoever holds it.
        vec3 face = normalize(-away * vec3(1.0, 0.45, 1.0)), up = cross(right, face); if (up.y < 0.0) up = -up;
        vAir = at + (right * p.x + up * p.y - face * p.z) * fly.w;
      } else {
        vec3 on = hand + away * cord; on.y -= sin(cord * 3.14159) * length(away) * 0.045;
        vec3 toEye = cameraPosition - on; vAir = on + normalize(cross(away, toEye)) * position.x * (0.004 + 0.00055 * length(toEye));
      }
      vPaint = color; vThin = 0.8;
      gl_Position = projectionMatrix * viewMatrix * vec4(vAir, 1.0);
    }`,
  fragmentShader,
})
