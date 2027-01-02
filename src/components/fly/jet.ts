import * as THREE from "three";
import { mergeGeometries } from "three/examples/jsm/utils/BufferGeometryUtils.js";

/*
 * The fighter, built from cross-sections: nose towards -z, 7 units long, one
 * mesh. Each point knows its part: 0 skin, 1 dark metal, 2 glass, 3 lamp,
 * 4 engine, 5 missile, and how much light the rest of the jet leaves it.
 */
type Section = { z: number; w: number; t: number; b: number; x?: number; y?: number; e?: number };

/** Where the evening sun stands. */
const SUN_AT = [0.46, 0.17, -0.87] as const;

function tag(g: THREE.BufferGeometry, part: number) {
  g.deleteAttribute("uv");
  g.setAttribute("part", new THREE.BufferAttribute(new Float32Array(g.attributes.position.count).fill(part), 1));
  return g;
}

/** A skin through rounded sections, smoothed along its length. */
function loft(sections: Section[], part: number, around = 32, along = 48) {
  const n = sections.length - 1;
  const at = (key: "z" | "w" | "t" | "b" | "x" | "y" | "e", f: number) => {
    const i = Math.min(Math.floor(f), n - 1), t = f - i;
    const v = (k: number) => sections[Math.min(Math.max(k, 0), n)][key] ?? (key === "e" ? 2 : 0);
    const [a, b, c, d] = [v(i - 1), v(i), v(i + 1), v(i + 2)];
    const s = 0.5 * (2 * b + (c - a) * t + (2 * a - 5 * b + 4 * c - d) * t * t + (3 * b - a - 3 * c + d) * t ** 3);
    return Math.min(Math.max(s, Math.min(b, c)), Math.max(b, c));
  };
  const pos: number[] = [], index: number[] = [];
  for (let i = 0; i <= along; i++) {
    const f = (i / along) * n, e = 2 / at("e", f);
    for (let j = 0; j < around; j++) {
      const a = (j / around) * Math.PI * 2, c = Math.cos(a), s = Math.sin(a);
      pos.push(at("x", f) + Math.sign(c) * Math.abs(c) ** e * at("w", f), at("y", f) + Math.sign(s) * Math.abs(s) ** e * at(s > 0 ? "t" : "b", f), at("z", f));
      if (i < along) {
        const k = i * around, j2 = (j + 1) % around;
        index.push(k + j, k + around + j2, k + around + j, k + j, k + j2, k + around + j2);
      }
    }
  }
  const g = new THREE.BufferGeometry();
  g.setAttribute("position", new THREE.Float32BufferAttribute(pos, 3));
  g.setIndex(index);
  g.computeVertexNormals();
  return tag(g, part);
}

/** A wing or fin: a thin blade between two edges, with a true wing section. */
function blade(root: [number, number, number, number], tip: [number, number, number, number], thick: number, up: [number, number], part = 0) {
  // [x, y, front z, back z]; `up` is which way its flat side faces.
  const span = 14, chord = 14, pos: number[] = [], index: number[] = [];
  const bulge = (c: number) => 2.9 * (0.2969 * Math.sqrt(c) - 0.126 * c - 0.3516 * c * c + 0.2843 * c ** 3 - 0.1036 * c ** 4) * 1.75;
  for (const side of [1, -1]) {
    const from = pos.length / 3;
    for (let i = 0; i <= span; i++)
      for (let j = 0; j <= chord; j++) {
        // The very tip closes in a round edge.
        const s = i / span, c = (j / chord) ** 1.7, t = thick * (1 - 0.7 * s) * bulge(c) * side * (i === span ? 0.05 : 1);
        const k = root.map((v, n) => v + (tip[n] - v) * s);
        pos.push(k[0] + up[0] * t, k[1] + up[1] * t, k[2] + (k[3] - k[2]) * c);
      }
    for (let i = 0; i < span; i++)
      for (let j = 0; j < chord; j++) {
        const a = from + i * (chord + 1) + j, b = a + chord + 1;
        index.push(...(side > 0 ? [a, a + 1, b + 1, a, b + 1, b] : [a, b + 1, a + 1, a, b, b + 1]));
      }
  }
  const g = new THREE.BufferGeometry();
  g.setAttribute("position", new THREE.Float32BufferAttribute(pos, 3));
  g.setIndex(index);
  g.computeVertexNormals();
  // Whichever way it was built, its faces look outwards.
  const n = g.attributes.normal, mid = (chord >> 1) + (span >> 1) * (chord + 1);
  if (n.getX(mid) * up[0] + n.getY(mid) * up[1] < 0) {
    for (let k = 0; k < index.length; k += 3) [index[k], index[k + 1]] = [index[k + 1], index[k]];
    g.setIndex(index);
    g.computeVertexNormals();
  }
  return tag(g, part);
}

/** A missile with its fins, and the rail or pylon that holds it. */
function missile(x: number, y: number, z: number, long: number, wide: number) {
  const tube = (part: number, ...s: [number, number][]) => loft(s.map(([a, w]) => ({ x, y, z: z + a * long, w: w * wide, t: w * wide, b: w * wide })), part, 14, 16);
  const fin = (a: number, at: number, size: number) => {
    const c = Math.cos(a), d = Math.sin(a), o = wide * 0.8;
    return blade([x + c * o, y + d * o, z + at * long, z + (at + size) * long], [x + c * wide * 3.2, y + d * wide * 3.2, z + (at + size * 0.7) * long, z + (at + size) * long], 0.008, [-d, c], 5);
  };
  return [tube(5, [0, 0.05], [0.05, 0.6], [0.14, 1], [1, 1], [1.001, 0.05]), ...[0, 1, 2, 3].flatMap((k) => [fin(Math.PI / 4 + (k * Math.PI) / 2, 0.86, 0.13), fin(Math.PI / 4 + (k * Math.PI) / 2, 0.24, 0.08)])];
}

/**
 * How open each point is to the sky, and whether the sun reaches it past the
 * rest of the jet: short walks through a small grid of where the jet is.
 */
function shade(g: THREE.BufferGeometry) {
  const H = 0.07, lo = [-3.4, -0.75, -4.3], n = [98, 34, 120], grid = new Uint8Array(n[0] * n[1] * n[2]);
  const p = g.attributes.position, nor = g.attributes.normal, index = g.index!, part = g.attributes.part;
  const cell = (x: number, y: number, z: number) => {
    const i = ((x - lo[0]) / H) | 0, j = ((y - lo[1]) / H) | 0, k = ((z - lo[2]) / H) | 0;
    return i < 0 || j < 0 || k < 0 || i >= n[0] || j >= n[1] || k >= n[2] ? -1 : (i * n[1] + j) * n[2] + k;
  };
  const a = new THREE.Vector3(), b = new THREE.Vector3(), c = new THREE.Vector3();
  for (let t = 0; t < index.count; t += 3) {
    a.fromBufferAttribute(p, index.getX(t));
    b.fromBufferAttribute(p, index.getX(t + 1)).sub(a);
    c.fromBufferAttribute(p, index.getX(t + 2)).sub(a);
    const steps = Math.min(12, Math.ceil(Math.max(b.length(), c.length()) / H));
    for (let i = 0; i <= steps; i++)
      for (let j = 0; j <= steps - i; j++) {
        const at = cell(a.x + (b.x * i + c.x * j) / steps, a.y + (b.y * i + c.y * j) / steps, a.z + (b.z * i + c.z * j) / steps);
        if (at >= 0) grid[at] = 1;
      }
  }
  const ways = Array.from({ length: 22 }, (_, i) => {
    const y = 1 - (2 * i + 1) / 22, k = Math.sqrt(1 - y * y);
    return [Math.cos(i * 2.39996) * k, y, Math.sin(i * 2.39996) * k];
  });
  const sun = new THREE.Vector3(...SUN_AT).normalize();
  const out = new Float32Array(p.count * 2);
  for (let i = 0; i < p.count; i++) {
    const N = [nor.getX(i), nor.getY(i), nor.getZ(i)], at = [p.getX(i) + N[0] * 0.13, p.getY(i) + N[1] * 0.13, p.getZ(i) + N[2] * 0.13];
    const clear = (d: number[], far: number) => {
      for (let t = 0.02; t < far; t += H) {
        const k = cell(at[0] + d[0] * t, at[1] + d[1] * t, at[2] + d[2] * t);
        if (k >= 0 && grid[k]) return Math.min(1, t / far);
      }
      return 1;
    };
    let open = 0, all = 0;
    for (const d of ways) {
      const w = d[0] * N[0] + d[1] * N[1] + d[2] * N[2];
      if (w <= 0.05) continue;
      open += w * clear(d, 0.85);
      all += w;
    }
    out[i * 2] = part.getX(i) === 2 ? 1 : open / all;
    // Straight, and a little to each side, for a soft edge.
    let lit = 0;
    for (const o of [-0.05, 0, 0.05]) lit += clear([sun.x + o, sun.y + o * 0.6, sun.z], 2.6) === 1 ? 1 : 0;
    out[i * 2 + 1] = lit / 3;
  }
  g.setAttribute("shade", new THREE.BufferAttribute(out, 2));
}

function mirror(g: THREE.BufferGeometry) {
  const m = g.clone().applyMatrix4(new THREE.Matrix4().makeScale(-1, 1, 1));
  const i = m.index!;
  for (let k = 0; k < i.count; k += 3) {
    const a = i.getX(k);
    i.setX(k, i.getX(k + 1));
    i.setX(k + 1, a);
  }
  return m;
}

let built: THREE.BufferGeometry | null = null;
export function jetGeometry() {
  if (built) return built;
  const one = [
    loft([{ z: -3.7, w: 0.01, t: 0.01, b: 0.01, y: -0.02 }, { z: -3.2, w: 0.13, t: 0.1, b: 0.09, y: -0.01 }, { z: -2.4, w: 0.29, t: 0.22, b: 0.19 }, { z: -1.5, w: 0.42, t: 0.3, b: 0.25, e: 2.3 }, { z: -0.5, w: 0.6, t: 0.36, b: 0.28, e: 2.8 }, { z: 0.7, w: 0.74, t: 0.34, b: 0.27, e: 3 }, { z: 1.9, w: 0.7, t: 0.28, b: 0.24, e: 3 }, { z: 2.7, w: 0.56, t: 0.17, b: 0.16, e: 2.8 }, { z: 3.0, w: 0.12, t: 0.05, b: 0.05 }, { z: 3.06, w: 0.004, t: 0.004, b: 0.004 }], 0, 40, 72),
    loft([{ z: -2.35, w: 0.02, t: 0.01, b: 0.04, y: 0.19 }, { z: -2.0, w: 0.17, t: 0.17, b: 0.1, y: 0.2 }, { z: -1.45, w: 0.235, t: 0.29, b: 0.1, y: 0.23 }, { z: -0.8, w: 0.21, t: 0.23, b: 0.1, y: 0.28 }, { z: -0.1, w: 0.06, t: 0.05, b: 0.1, y: 0.33 }], 2, 28, 36),
    loft([{ z: -0.75, w: 0.1, t: 0.1, b: 0.04, y: 0.3 }, { z: 0.2, w: 0.2, t: 0.12, b: 0.04, y: 0.32 }, { z: 1.6, w: 0.12, t: 0.06, b: 0.04, y: 0.3 }], 0, 20, 20),
    // The probe on the nose, the frame across the canopy, the hook.
    loft([{ z: -4.15, w: 0.004, t: 0.004, b: 0.004, y: -0.02 }, { z: -3.65, w: 0.014, t: 0.014, b: 0.014, y: -0.02 }], 1, 8, 4),
    loft([{ z: -1.79, w: 0.212, t: 0.263, b: 0.1, y: 0.215 }, { z: -1.73, w: 0.222, t: 0.273, b: 0.1, y: 0.215 }], 1, 28, 2),
    loft([{ z: -0.92, w: 0.222, t: 0.248, b: 0.1, y: 0.272 }, { z: -0.84, w: 0.218, t: 0.24, b: 0.1, y: 0.278 }], 1, 28, 2),
  ];
  const pair = [
    // Intake and its dark mouth, then the engine.
    loft([{ x: 0.62, y: -0.05, z: -1.15, w: 0.17, t: 0.24, b: 0.24, e: 5 }, { x: 0.68, y: -0.05, z: -0.2, w: 0.24, t: 0.27, b: 0.25, e: 4 }, { x: 0.66, y: -0.02, z: 1.4, w: 0.27, t: 0.25, b: 0.24, e: 3 }, { x: 0.47, z: 2.75, w: 0.27, t: 0.24, b: 0.23 }], 0, 28, 30),
    loft([{ x: 0.62, y: -0.05, z: -1.152, w: 0.001, t: 0.001, b: 0.001, e: 5 }, { x: 0.62, y: -0.05, z: -1.15, w: 0.148, t: 0.215, b: 0.215, e: 5 }], 1, 24, 2),
    loft([{ x: 0.47, z: 2.7, w: 0.262, t: 0.235, b: 0.225 }, { x: 0.46, z: 3.0, w: 0.25, t: 0.23, b: 0.23 }, { x: 0.45, z: 3.3, w: 0.205, t: 0.2, b: 0.2 }, { x: 0.45, z: 3.301, w: 0.17, t: 0.165, b: 0.165 }, { x: 0.46, z: 3.05, w: 0.16, t: 0.16, b: 0.16 }], 1, 28, 26),
    loft([{ x: 0.46, z: 3.08, w: 0.165, t: 0.165, b: 0.165 }, { x: 0.46, z: 3.081, w: 0.001, t: 0.001, b: 0.001 }], 4, 24, 2),
    // Leading-edge root, wing, tail, canted fin.
    blade([0.4, 0.05, -2.0, 0.6], [0.95, 0.03, -0.35, 0.6], 0.05, [0, 1]),
    blade([0.6, 0.02, -0.55, 2.0], [3.05, -0.06, 1.35, 1.95], 0.085, [0, 1]),
    blade([0.55, 0.0, 2.0, 3.25], [1.75, -0.04, 2.95, 3.45], 0.05, [0, 1]),
    blade([0.66, 0.2, 1.15, 2.6], [1.18, 1.32, 2.15, 2.85], 0.045, [0.91, -0.42]),
    // Petals round the nozzle.
    ...Array.from({ length: 14 }, (_, k) => {
      const a = (k / 14) * Math.PI * 2, c = Math.cos(a), d = Math.sin(a);
      return blade([0.46 + c * 0.235, d * 0.222, 2.98, 3.32], [0.46 + c * 0.235 - d * 0.085, d * 0.222 + c * 0.085, 2.98, 3.32], 0.02, [c, d], 1);
    }),
    // Wing-tip missile on its rail, and two more slung below on pylons.
    loft([{ x: 3.05, y: -0.06, z: 1.15, w: 0.05, t: 0.03, b: 0.03 }, { x: 3.05, y: -0.06, z: 2.05, w: 0.05, t: 0.03, b: 0.03 }], 1, 10, 4),
    ...missile(3.14, -0.06, 0.55, 1.75, 0.05),
    blade([1.45, 0, 0.6, 1.6], [1.45, -0.24, 0.75, 1.5], 0.03, [1, 0]),
    ...missile(1.45, -0.31, 0.05, 2.0, 0.068),
    blade([2.15, -0.02, 0.95, 1.75], [2.15, -0.22, 1.05, 1.65], 0.025, [1, 0]),
    ...missile(2.15, -0.28, 0.45, 1.75, 0.055),
    // Lamps at the wing tip and the fin.
    loft([{ x: 2.98, y: -0.05, z: 1.3, w: 0.02, t: 0.02, b: 0.02 }, { x: 2.98, y: -0.05, z: 1.4, w: 0.02, t: 0.02, b: 0.02 }], 3, 8, 3),
  ];
  built = mergeGeometries([...one, ...pair, ...pair.map(mirror)]);
  shade(built);
  built.computeBoundingSphere();
  return built;
}

/** The evening sky in one direction, without the clouds: what the paint reflects. */
export const SKY = `
  const vec3 SUN = vec3(0.4609, 0.1703, -0.8716);
  vec3 sky(vec3 d){
    float sun = max(dot(d, SUN), 0.0), h = max(d.y, 0.0), side = 0.5 + 0.5 * dot(normalize(vec3(d.x, 0.001, d.z)), vec3(0.468, 0.0, -0.884));
    vec3 c = mix(vec3(0.1, 0.19, 0.5), vec3(0.01, 0.03, 0.14), 1.0 - exp(-h * 3.4));
    // Warm air along the horizon, thickest under the sun.
    c = mix(c, mix(vec3(0.17, 0.2, 0.42), vec3(1.3, 0.5, 0.17), pow(side, 9.0)), exp(-h * mix(9.0, 5.5, side)) * 0.85);
    return c * 0.3 + vec3(1.0, 0.5, 0.2) * (pow(sun, 14.0) * 0.1 + pow(sun, 150.0) * 0.45);
  }`;

export const TONE = `
    c = (c * (2.51 * c + 0.03)) / (c * (2.43 * c + 0.59) + 0.14);
    gl_FragColor = vec4(c, 1.0);
    #include <colorspace_fragment>`;

export function jetMaterial(paint: string, light: string) {
  return new THREE.ShaderMaterial({
    uniforms: { uPaint: { value: new THREE.Color(paint) }, uLight: { value: new THREE.Color(light) }, uHurt: { value: 0 }, uBurn: { value: 0.6 } },
    vertexShader: `
      attribute float part; attribute vec2 shade; varying float vPart; varying vec2 vShade; varying vec3 vN, vV, vP, vO;
      void main(){ vPart = part; vShade = shade; vP = position; vO = normal; vec4 w = modelMatrix * vec4(position, 1.0); vV = cameraPosition - w.xyz; vN = mat3(modelMatrix) * normal; gl_Position = projectionMatrix * viewMatrix * w; }`,
    fragmentShader: `
      uniform vec3 uPaint, uLight; uniform float uHurt, uBurn; varying float vPart; varying vec2 vShade; varying vec3 vN, vV, vP, vO;
      ${SKY}
      float hash(vec2 p){ return fract(sin(dot(p, vec2(12.9898, 78.233))) * 43758.5453); }
      float noise(vec2 p){ vec2 i = floor(p), f = fract(p); f = f * f * (3.0 - 2.0 * f); return mix(mix(hash(i), hash(i + vec2(1.0, 0.0)), f.x), mix(hash(i + vec2(0.0, 1.0)), hash(i + 1.0), f.x), f.y); }
      // A thin gap between two panels, drawn no finer than a pixel.
      float gap(float d, float w){ float px = fwidth(d); return smoothstep(w + px, w, abs(d)) * clamp(w * 2.5 / (px + 0.0001), 0.15, 1.0); }
      float cuts(float v, float every){ float f = v / every; return gap((fract(f) - 0.5) * every, 0.004); }
      // What is round it: the sky above, lit cloud below.
      vec3 room(vec3 r, float rough){
        vec3 up = sky(normalize(vec3(r.x, max(r.y, 0.02), r.z))), low = mix(vec3(0.03, 0.05, 0.13), vec3(0.28, 0.13, 0.08), 0.5 + 0.5 * dot(r, vec3(0.46, 0.0, -0.88)));
        return mix(low, up, smoothstep(-0.12 - rough * 0.6, 0.06 + rough * 0.6, r.y));
      }
      void main(){
        vec3 n = normalize(vN), v = normalize(vV); float part = floor(vPart + 0.5);
        vec3 base = uPaint, metal = vec3(0.045); float rough = 0.42, ax = abs(vP.x);
        if (part == 0.0) {
          bool fin = abs(vO.x) > 0.75 && vP.y > 0.25, wing = ax > 0.98 && !fin;
          vec2 q = fin ? vP.yz : vec2(ax, vP.z);
          // Panels, then the moving edges of the wing, tail and fin.
          float line = max(cuts(q.y + 0.13 * floor(q.x / 0.42), 0.62), cuts(q.x, 0.42)) * 0.7;
          if (wing && vP.z < 2.02) line = max(line, max(gap(vP.z - (1.62 + (ax - 1.0) * 0.07), 0.009), gap(ax - 2.05, 0.008) * step(1.62, vP.z)));
          if (wing) line = max(line, gap(vP.z - (-0.3 + (ax - 0.72) * 0.79), 0.006) * step(vP.z, 1.5));
          if (fin) line = max(line, gap(vP.z - (2.3 + (vP.y - 0.2) * 0.22), 0.008));
          vec2 plate = floor(vec2(q.x / 0.42, (q.y + 0.13 * floor(q.x / 0.42)) / 0.62));
          base *= 0.9 + 0.17 * hash(plate);
          // Wear: streaks blown back along the jet, soot round the engines.
          float worn = noise(vec2(q.x * 26.0, q.y * 2.2)) * 0.6 + noise(q * 7.0) * 0.4;
          base *= 0.8 + 0.38 * worn; rough += 0.2 * (worn - 0.5) + 0.1 * hash(plate + 3.0);
          base = mix(base, base * vec3(0.4, 0.36, 0.34), smoothstep(1.7, 3.0, vP.z) * step(ax, 0.9) * 0.8);
          // A darker top, as painted for real, and black ahead of the glass.
          base *= mix(1.0, 0.72, smoothstep(0.1, 0.8, vO.y) * smoothstep(0.44, 0.56, noise(vec2(vP.x * 0.9 + 4.0, vP.z * 0.7))));
          base = mix(base, vec3(0.012), smoothstep(0.16, 0.13, ax) * step(0.1, vO.y) * step(vP.z, -2.2) * step(-3.1, vP.z));
          base = mix(base, vec3(0.05, 0.05, 0.055), step(vP.z, -3.3));
          // One band of colour on the fin.
          if (fin) base = mix(base, uLight * 0.55, step(0.98, vP.y) * step(vP.y, 1.16));
          base *= 1.0 - 0.72 * line;
        }
        if (part == 1.0) { float heat = smoothstep(2.9, 3.3, vP.z); base = mix(vec3(0.03, 0.031, 0.034), vec3(0.07, 0.055, 0.045), heat); metal = mix(vec3(0.06), vec3(0.34, 0.27, 0.22), heat); rough = mix(0.4, 0.34, heat); }
        if (part == 2.0) { base = vec3(0.006, 0.006, 0.005); metal = vec3(0.13, 0.1, 0.06); rough = 0.06; }
        if (part == 5.0) { base = vec3(0.42, 0.42, 0.4) * (vP.z < 0.0 ? 0.9 : 1.0); rough = 0.45; }
        rough = clamp(rough, 0.05, 0.9);
        float open = vShade.x * vShade.x, nv = max(dot(n, v), 0.02), nl = max(dot(n, SUN), 0.0);
        vec3 h = normalize(SUN + v), r = reflect(-v, n), sunlight = vec3(6.0, 3.0, 1.35) * smoothstep(0.1, 0.9, vShade.y);
        float a = rough * rough, a2 = a * a, nh = max(dot(n, h), 0.0), q = nh * nh * (a2 - 1.0) + 1.0;
        float shine = a2 / (3.1416 * q * q) * 0.25 / max(mix(nl, 1.0, a * 0.5) * mix(nv, 1.0, a * 0.5), 0.04);
        vec3 fr = metal + (1.0 - metal) * pow(1.0 - max(dot(h, v), 0.0), 5.0), edge = metal + (max(vec3(1.0 - rough), metal) - metal) * pow(1.0 - nv, 5.0);
        vec3 c = base * (sunlight * nl * 0.32 + room(n, 1.0) * 1.7 * open);
        c += sunlight * nl * min(fr * shine, vec3(4.0)) * 0.55 + room(r, rough) * edge * mix(0.35, 1.0, open);
        // The burners light the tail from behind.
        c += base * vec3(1.0, 0.5, 0.25) * uBurn * smoothstep(2.2, 3.6, vP.z) * max(vO.z, 0.15) * 1.6;
        if (part == 3.0) c = (vP.x > 0.0 ? vec3(0.3, 3.0, 1.0) : vec3(3.4, 0.25, 0.15));
        if (part == 4.0) c = mix(vec3(0.9, 0.35, 0.12), vec3(6.0, 3.9, 2.3), uBurn);
        c = mix(c, vec3(3.0, 2.2, 1.6), uHurt * 0.45);
        ${TONE}
      }`,
  });
}

/** Two flames behind the engines, each a bright core inside a soft plume. */
export function flameGeometry() {
  const plume = (wide: number, long: number) => new THREE.CylinderGeometry(wide, wide * 0.25, long, 20, 20, true).rotateX(-Math.PI / 2).translate(0, 0, long / 2);
  const both = [plume(0.16, 1), plume(0.1, 0.72)];
  return mergeGeometries([0.46, -0.46].flatMap((x) => both.map((g) => g.clone().translate(x, 0, 0))));
}

export function flameMaterial(color: string) {
  return new THREE.ShaderMaterial({
    transparent: true,
    depthWrite: false,
    side: THREE.DoubleSide,
    blending: THREE.AdditiveBlending,
    uniforms: { uTime: { value: 0 }, uColor: { value: new THREE.Color(color) } },
    vertexShader: `
      uniform float uTime; varying float vZ; varying vec3 vN, vV;
      void main(){
        vZ = position.z; vec3 p = position; float mid = sign(p.x) * 0.46;
        p.xy = vec2(mid, 0.0) + (p.xy - vec2(mid, 0.0)) * (1.0 + 0.1 * sin(vZ * 30.0) * (1.0 - vZ)) + vZ * 0.012 * vec2(sin(uTime * 61.0), cos(uTime * 47.0));
        vec4 w = modelViewMatrix * vec4(p, 1.0); vN = normalMatrix * normal; vV = -w.xyz; gl_Position = projectionMatrix * w; }`,
    fragmentShader: `
      uniform float uTime; uniform vec3 uColor; varying float vZ; varying vec3 vN, vV;
      void main(){
        // Thin at its edges, as gas is; bright knots where the flow crosses.
        float body = pow(abs(dot(normalize(vN), normalize(vV))), 2.2), fade = pow(max(1.0 - vZ, 0.0), 1.9);
        float knots = 0.55 + 0.9 * pow(0.5 + 0.5 * sin(vZ * 30.0 + 1.2), 3.0) * (1.0 - vZ);
        float flick = 0.9 + 0.1 * sin(uTime * 83.0 + vZ * 9.0);
        vec3 c = mix(uColor, vec3(1.0, 0.62, 0.34), exp(-vZ * 5.0)) + vec3(1.0, 0.85, 0.7) * exp(-vZ * 9.0);
        gl_FragColor = vec4(c * body * fade * knots * flick * 0.95, 1.0);
        #include <colorspace_fragment>
      }`,
  });
}
