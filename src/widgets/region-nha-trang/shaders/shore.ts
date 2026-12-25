/**
 * How waves arrive at the beach, shared by the water and by the sand. The bed rises by 9 cm per metre, so a wave at `off` metres
 * from the beach runs at sqrt(g * 0.09 * off) and needs 2.13 * sqrt(off) seconds to arrive. While it slows down it grows (Green's law),
 * and it breaks when it is higher than 0.78 of the depth (McCowan). What is left runs up the sand and slides back like a ball on a slope.
 * shoreZ() and riverInside() are the same lines as in lib/terrain.ts.
 */
export const shoreGlsl = /* glsl */ `
  const float PERIOD = 7.6, SLOPE = 0.09;
  uniform sampler2D uFoam;
  /** The ready-made patches of shaders/ocean.ts, in the same sizes as fbm() and noise(). */
  float patches(vec2 p) { return texture2D(uFoam, p * 0.125).b; }
  float specks(vec2 p) { return texture2D(uFoam, p * 0.015625).a; }

  float shoreZ(float x) { return 5.0 * sin(x * 0.021) + 2.5 * sin(x * 0.057 + 1.3); }
  float riverInside(vec2 p) { return 14.0 - abs(p.x + 210.0 - 6.0 * sin(p.y * 0.03)); }
  /** Waves do not arrive everywhere at once. */
  float delay(float x) { return 9.0 * noise(vec2(x * 0.011, 5.0)) + 1.6 * noise(vec2(x * 0.09, 8.0)); }
  float sizeOf(float x, float n) { return 0.45 + 0.95 * noise(vec2(x * 0.024 + n * 3.7, n * 7.31)); }

  /** Height of the wave above still water, foam it carries, and foam it has left behind. */
  vec3 breaker(vec2 p, float off) {
    if (off <= 0.0 || off > 130.0) return vec3(0.0);
    float depth = off * SLOPE, turn = (uTime + delay(p.x) + 2.13 * sqrt(off)) / PERIOD, n = floor(turn + 0.42);
    float behind = (turn - n) * PERIOD * sqrt(9.81 * depth);
    float grown = 0.42 * sizeOf(p.x, n) * pow(8.0 / max(depth, 0.02), 0.25), most = 0.78 * depth;
    float broken = smoothstep(0.85, 1.25, grown / most), height = min(grown, mix(most, 0.55 * depth + 0.05, broken)) * smoothstep(130.0, 60.0, off) * smoothstep(0.0, 1.2, off);
    float steep = clamp(grown / most, 0.0, 1.0), shape = behind < 0.0 ? behind / mix(6.0, 1.05, steep) : behind / mix(7.0, 3.4, steep);
    float roll = broken * smoothstep(-1.5, -0.7, behind) * smoothstep(2.4, 0.2, behind);
    float trail = broken * step(0.0, behind) * exp(-behind * 0.16);
    return vec3(height * exp(-shape * shape), roll, trail);
  }

  /** Metres that water has run up the sand, how long ago it arrived, and how far up the sand is still wet. */
  vec3 swash(float x) {
    float turn = (uTime + delay(x)) / PERIOD, n = floor(turn), since = (turn - n) * PERIOD;
    float speed = 2.0 + 1.5 * sizeOf(x, n) + 0.5 * noise(vec2(x * 0.45, n)), last = 2.0 + 1.5 * sizeOf(x, n - 1.0) + 0.5 * noise(vec2(x * 0.45, n - 1.0));
    float run = speed * since - 0.95 * since * since, top = speed * speed / 3.8, before = last * last / 3.8;
    return vec3(max(run, -0.4), since, since > speed / 1.9 ? top : max(run, before));
  }
  float bubbles(vec2 p, float amount) {
    float net = texture2D(uFoam, p * 0.23).r * 0.62 + texture2D(uFoam, p.yx * 0.071 + 0.3).r * 0.38;
    return smoothstep(1.0 - amount, 1.32 - amount * 0.75, net);
  }
  /** Foam of the water that runs up and down the sand: a bright rim, and a net behind it that thins out. */
  float swashFoam(vec2 p, float up, vec3 wash) {
    float inside = wash.x - up, rim = smoothstep(-0.05, 0.06, inside) * smoothstep(0.42, 0.08, inside + 0.25 * specks(p * 3.0));
    float net = step(0.0, inside) * (1.0 - smoothstep(1.5, 5.5, wash.y)) * 0.62;
    return max(rim * (0.95 - 0.55 * smoothstep(1.8, 4.0, wash.y)), bubbles(p + vec2(0.0, wash.x * 0.4), net));
  }
`
