import { ShaderMaterial } from 'three'
import { bayUniforms, commonGlsl } from './common'

// Same lines as shoreZ() and riverInside() in lib/terrain.ts.
const shoreGlsl = /* glsl */ `
  float shoreZ(float x) { return 5.0 * sin(x * 0.021) + 2.5 * sin(x * 0.057 + 1.3); }
  float riverInside(vec2 p) { return 14.0 - abs(p.x + 210.0 - 6.0 * sin(p.y * 0.03)); }
`

export const createWaterMaterial = () => new ShaderMaterial({
  uniforms: bayUniforms,
  transparent: true,
  vertexShader: /* glsl */ `
    ${commonGlsl}
    ${shoreGlsl}
    varying vec3 vWorld;
    void main() {
      vec4 world = modelMatrix * vec4(position, 1.0);
      float near = 1.0 - smoothstep(120.0, 400.0, distance(world.xyz, cameraPosition));
      // At the beach the sea lies flat just above the sand, so that the soft edge of the foam decides where it ends.
      float beach = 1.0 - smoothstep(0.0, 14.0, max(shoreZ(world.x) - world.z, riverInside(world.xz)));
      world.y += beach * 0.22 + (1.0 - beach) * near * (0.13 * sin(world.z * 0.16 + world.x * 0.03 + uTime * 0.9) + 0.09 * sin(world.x * 0.12 - world.z * 0.09 + uTime * 0.7));
      vWorld = world.xyz;
      gl_Position = projectionMatrix * viewMatrix * world;
    }`,
  fragmentShader: /* glsl */ `
    ${commonGlsl}
    varying vec3 vWorld;

    ${shoreGlsl}

    float ripples(vec2 p) {
      return noise(p * 0.22 + vec2(0.0, uTime * 0.22)) * 1.3
           + noise(p * 0.6 + vec2(uTime * 0.35, uTime * 0.2)) * 0.5
           + noise(p * 1.7 - vec2(uTime * 0.5, -uTime * 0.6)) * 0.17;
    }

    void main() {
      vec2 p = vWorld.xz;
      vec3 toEye = cameraPosition - vWorld;
      float away = length(toEye), out_ = shoreZ(p.x) - p.y, wet = max(out_, riverInside(p));
      toEye /= away;

      // Slopes fade with distance, otherwise the far sea flickers.
      float e = 0.25 + away * 0.004, h = ripples(p), strength = 0.55 / (1.0 + away * 0.008);
      vec3 normal = normalize(vec3((h - ripples(p + vec2(e, 0.0))) / e * strength, 1.0, (h - ripples(p + vec2(0.0, e))) / e * strength));

      float depth = max(wet, 0.0) * 0.09, reef = smoothstep(0.42, 0.68, fbm(p * 0.035)) * smoothstep(1.0, 3.0, depth);
      vec3 shallow = vec3(0.06, 0.56, 0.5), deep = vec3(0.003, 0.12, 0.2);
      vec3 body = mix(shallow, deep, 1.0 - exp(-depth * 0.24));
      body = mix(body, body * vec3(0.35, 0.55, 0.6), reef * 0.75 * exp(-depth * 0.08)) * uDay;

      float facing = max(dot(normal, toEye), 0.0), fresnel = 0.02 + 0.98 * pow(1.0 - facing, 5.0);
      vec3 bounced = reflect(-toEye, normal); bounced.y = abs(bounced.y);
      vec3 color = mix(body, skyColor(bounced), min(fresnel, 0.75));
      color += uSunColor * pow(max(dot(bounced, uSun), 0.0), 420.0) * 9.0;

      // Foam runs up the sand and slides back, with a second broken line further out.
      float bend = (noise(p * vec2(0.35, 0.2)) - 0.5) * 2.2, wash = 1.7 + 1.3 * sin(uTime * 0.55 + p.x * 0.05) + bend;
      float cells = abs(noise(p * 1.7 + vec2(uTime * 0.1, uTime * 0.16)) - 0.5) * 2.0, fine = abs(noise(p * 4.3 - vec2(uTime * 0.12, 0.0)) - 0.5) * 2.0;
      // Bubbles leave a net of thin lines; it is dense at the front and thins out behind it.
      float net = 1.0 - smoothstep(0.1, 0.42, min(cells, fine * 1.3 + 0.08)), behind = 1.0 - smoothstep(0.0, 4.5, out_ - wash);
      float front = 1.0 - smoothstep(0.0, 0.55, abs(out_ - wash + 1.4 + bend * 0.3)), body_ = 1.0 - smoothstep(wash - 1.2, wash + 0.5, out_);
      float foam = max(max(front * 0.95, body_ * (0.38 + 0.5 * net)), behind * net * 0.6);
      float line = 9.5 + 3.0 * sin(uTime * 0.28 + p.x * 0.03) + bend * 1.6, breaking = smoothstep(0.42, 0.66, noise(vec2(p.x * 0.06 + uTime * 0.03, 3.0)));
      foam = max(foam, (1.0 - smoothstep(0.0, 1.3, abs(out_ - line))) * breaking * (0.35 + 0.65 * net));
      vec3 white = mix(vec3(0.95, 0.97, 0.95), uHorizon, 0.3) * mix(0.14, 1.0, uDay);
      color = mix(color, white, clamp(foam, 0.0, 1.0));

      color = mix(color, skyColor(normalize(vec3(-toEye.x, 0.0, -toEye.z))), smoothstep(200.0, 2300.0, away) * 0.85);
      float alpha = max(smoothstep(-1.4, 7.0, wet) * 0.96, clamp(foam, 0.0, 1.0) * smoothstep(-1.8, -0.4, out_));
      gl_FragColor = vec4(color, alpha);
      #include <tonemapping_fragment>
      #include <colorspace_fragment>
    }`,
})
