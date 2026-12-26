import { CustomBlending, OneFactor, OneMinusSrcAlphaFactor, ShaderMaterial } from 'three'
import { TILES } from '../lib/ocean'
import { bayUniforms, commonGlsl, GLINTS } from './common'
import { shoreGlsl } from './shore'

const turns = TILES.map(({ size }) => (1 / size).toFixed(8))

/**
 * Water adds the light it mirrors and scatters, and lets the sea bed shine through. The sand below takes care of the colour that
 * is lost on the way down and up again (see createLandMaterial).
 */
export const createWaterMaterial = () => new ShaderMaterial({
  uniforms: bayUniforms,
  defines: { GLINTS },
  transparent: true,
  blending: CustomBlending, blendSrc: OneFactor, blendDst: OneMinusSrcAlphaFactor,
  vertexShader: /* glsl */ `
    ${commonGlsl}
    ${shoreGlsl}
    uniform sampler2D uWaves[2];
    varying vec3 vWorld;
    varying vec2 vRest;
    varying float vLift;
    void main() {
      vec4 world = modelMatrix * vec4(position, 1.0);
      vRest = world.xz;
      float off = offShore(world.xz), wet = max(off, riverInside(world.xz)), away = distance(world.xyz, cameraPosition);
      float open_ = (smoothstep(4.0, 45.0, off) + 0.08) * CALM;
      vec3 moved = textureLod(uWaves[0], vRest * ${turns[0]}, 0.0).xyz * (1.0 - smoothstep(500.0, 1100.0, away)) + textureLod(uWaves[1], vRest * ${turns[1]}, 0.0).xyz * (1.0 - smoothstep(60.0, 160.0, away));
      vLift = moved.y * open_ + breaker(vRest, off).x;
      world.xyz += vec3(moved.x * open_, vLift, moved.z * open_);
      // On dry land the sea hides below the sand, which draws the last thin sheet of water itself.
      world.y -= smoothstep(0.0, -1.0, wet) * 0.5;
      vWorld = world.xyz;
      gl_Position = projectionMatrix * viewMatrix * world;
    }`,
  fragmentShader: /* glsl */ `
    ${commonGlsl}
    ${shoreGlsl}
    uniform sampler2D uSlopes[3];
    uniform vec3 uGlintAt[GLINTS], uGlint[GLINTS];
    varying vec3 vWorld;
    varying vec2 vRest;
    varying float vLift;

    void main() {
      vec2 p = vRest;
      float off = offShore(p), river = riverInside(p), wet = max(off, river);
      if (wet < -0.9) discard;
      vec3 toEye = cameraPosition - vWorld;
      float away = length(toEye); toEye /= away;

      float open_ = (smoothstep(4.0, 45.0, off) + 0.08) * CALM, small = smoothstep(-0.5, 7.0, wet);
      vec4 a = texture2D(uSlopes[0], p * ${turns[0]}) * open_, b = texture2D(uSlopes[1], p * ${turns[1]}) * mix(0.35, 1.0, open_), c = texture2D(uSlopes[2], p * ${turns[2]}) * small;
      vec2 slope = a.xy + b.xy + c.xy;
      // Waves too fine for the pixels do not vanish: they make the surface rougher.
      float rough = max(a.z - dot(a.xy, a.xy), 0.0) + max(b.z - dot(b.xy, b.xy), 0.0) + max(c.z - dot(c.xy, c.xy), 0.0) + 0.0012;

      vec3 wave = breaker(p, off);
      if (off > 0.0 && off < 130.0) {
        float e = 0.12 + away * 0.004;
        slope += vec2(breaker(p + vec2(e, 0.0), offShore(p + vec2(e, 0.0))).x - wave.x, breaker(p + vec2(0.0, e), offShore(p + vec2(0.0, e))).x - wave.x) / e;
      }
      vec3 normal = normalize(vec3(-slope.x, 1.0, -slope.y));
      float facing = dot(normal, toEye);
      // From far away one only sees the sides of the waves that are turned towards the eye.
      if (facing < 0.02) { normal = normalize(normal + toEye * (0.02 - facing)); facing = 0.02; }

      float spread = sqrt(rough), fresnel = 0.02 + 0.98 * pow(1.0 - facing, 5.0 * exp(-2.69 * spread)) / (1.0 + 22.7 * pow(spread, 1.5));
      vec3 mirrored = reflect(-toEye, normal);
      mirrored.y = abs(mirrored.y) + spread * 0.35;
      vec3 light = skyColor(normalize(mirrored)) * fresnel;

      // The sun in thousands of tiny mirrors: Beckmann's formula for slopes that are spread like these.
      vec3 middle = normalize(uSun + toEye);
      float up = max(dot(middle, normal), 0.01), tangent = (1.0 - up * up) / (up * up), width = rough * 2.0 + 0.0008;
      float glint = exp(-tangent / width) / (3.14159 * width * up * up * up * up) / (4.0 * max(facing, 0.12)) * (0.02 + 0.98 * pow(1.0 - max(dot(middle, toEye), 0.0), 5.0));
      light += uSunColor * min(glint * 3.14159, 60.0) * smoothstep(0.0, 0.05, uSun.y);

      // Lamps on boats and piers, as long trembling streaks
      if (uNight > 0.0) for (int i = 0; i < GLINTS; i++) {
        vec3 to = uGlintAt[i] - vWorld; float d2 = dot(to, to), wide = rough * 2.0 + 0.004; vec3 dir = to * inversesqrt(d2), half_ = normalize(dir + toEye);
        float n = max(dot(half_, normal), 0.01), t = (1.0 - n * n) / (n * n);
        light += uGlint[i] * uNight * min(exp(-t / wide) / (3.14159 * wide * n * n * n * n) / (4.0 * max(facing, 0.12)) * (0.02 + 0.98 * pow(1.0 - max(dot(half_, toEye), 0.0), 5.0)), 6.0) / (d2 + 12.0);
      }

      // Light that has been under water. Thin crests in front of the sun glow.
      float depth = max(max(off * SLOPE, river * 0.15), 0.0) + wave.x, path = depth / max(sqrt(1.0 - (1.0 - facing * facing) * 0.565), 0.4), far = smoothstep(70.0, 420.0, off);
      vec3 falling = uSunColor * max(uSun.y, 0.0) + uAmbient;
      vec3 body = mix(SHALLOWS, DEEP, far) * falling;
      body += vec3(0.02, 0.15, 0.12) * uSunColor * pow(max(dot(-toEye, normalize(uSun + vec3(0.0, -0.25, 0.0))), 0.0), 3.0) * clamp(vLift * 1.6 + 0.12, 0.0, 1.0);
      body += vec3(0.02, 0.12, 0.10) * falling * smoothstep(0.1, 0.6, wave.x) * 0.6;
      float murky = 1.0 - exp(-path * MURK - far * 6.0);
      light += body * (1.0 - fresnel) * murky;
      float cover = 1.0 - (1.0 - fresnel) * (1.0 - murky);

      // In a cave the water mirrors rock instead of sky, and the lamps on it.
      float roofed = indoorsAt(vec3(p.x, 0.0, p.y));
      if (roofed > 0.0) light = light * (1.0 - 0.96 * roofed) + lampLight(vWorld, normal) * (0.03 + 0.5 * fresnel) * roofed;

      // Foam: the roller, what it leaves behind, the edge of the water, and a few white horses.
      float fold = a.w + b.w + c.w * 0.4, amount = max(max(wave.y, wave.z * 0.78), smoothstep(0.62, 1.15, fold) * 0.75 * smoothstep(200.0, 30.0, away));
      float foam = max(bubbles(p + vec2(0.0, uTime * 0.12), amount), wave.y * wave.y * 0.9);
      if (off < 3.0 && river < 0.0) foam = max(foam, swashFoam(p, -off, swash(along(p))) * smoothstep(3.0, 0.5, off));
      foam *= smoothstep(-0.9, -0.1, wet);
      vec3 white = vec3(0.86, 0.89, 0.9) * (uSunColor * (0.25 + 0.75 * max(dot(normalize(vec3(-slope.x, 1.4, -slope.y)), uSun), 0.0)) + uAmbient);
      light = mix(light, white, foam);
      cover = mix(cover, 1.0, foam);

      light = throughAir(light, -toEye * away, away) - skyColor(normalize(vec3(-toEye.x, 0.035, -toEye.z))) * (1.0 - exp(-away * 0.00031)) * (1.0 - cover);
      gl_FragColor = vec4(max(light, 0.0), cover);
    }`,
})
