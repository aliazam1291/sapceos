import * as THREE from "three";
import { mergeGeometries } from "three/examples/jsm/utils/BufferGeometryUtils.js";

/*
 * The fighter, built from cross-sections: nose towards -z, 7 units long, one
 * mesh. Each point knows its part: 0 skin, 1 dark metal, 2 glass, 3 light, 4 engine.
 */
type Section = { z: number; w: number; t: number; b: number; x?: number; y?: number; e?: number };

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
        index.push(k + j, k + around + j, k + around + j2, k + j, k + around + j2, k + j2);
      }
    }
  }
  const g = new THREE.BufferGeometry();
  g.setAttribute("position", new THREE.Float32BufferAttribute(pos, 3));
  g.setIndex(index);
  g.computeVertexNormals();
  return tag(g, part);
}

/** A wing or fin: a thin blade between two edges, sharp front and back. */
function blade(root: [number, number, number, number], tip: [number, number, number, number], thick: number, up: [number, number], part = 0) {
  // [x, y, front z, back z]; `up` is which way its flat side faces.
  const pos: number[] = [], cut: [number, number][] = [[0, 0], [0.12, 0.7], [0.45, 1], [0.85, 0.5], [1, 0]];
  const point = (s: number, c: number, side: number, h: number) => {
    const k = root.map((v, i) => v + (tip[i] - v) * s), t = thick * (1 - 0.7 * s) * h * side;
    return [k[0] + up[0] * t, k[1] + up[1] * t, k[2] + (k[3] - k[2]) * c];
  };
  const quad = (a: number[], b: number[], c: number[], d: number[]) => pos.push(...a, ...b, ...c, ...a, ...c, ...d);
  for (const side of [1, -1])
    for (let j = 0; j < 4; j++) {
      const [c0, h0] = cut[j], [c1, h1] = cut[j + 1];
      const q = [point(0, c0, side, h0), point(1, c0, side, h0), point(1, c1, side, h1), point(0, c1, side, h1)];
      if (side > 0) quad(q[3], q[2], q[1], q[0]);
      else quad(q[0], q[1], q[2], q[3]);
      const end = [point(1, c0, 1, h0), point(1, c0, -1, h0), point(1, c1, -1, h1), point(1, c1, 1, h1)];
      if (side > 0) quad(end[0], end[1], end[2], end[3]);
    }
  const g = new THREE.BufferGeometry();
  g.setAttribute("position", new THREE.Float32BufferAttribute(pos, 3));
  g.computeVertexNormals();
  g.setIndex([...Array(pos.length / 3).keys()]);
  return tag(g, part);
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
    loft([{ z: -3.7, w: 0.01, t: 0.01, b: 0.01, y: -0.02 }, { z: -3.2, w: 0.13, t: 0.1, b: 0.09, y: -0.01 }, { z: -2.4, w: 0.29, t: 0.22, b: 0.19 }, { z: -1.5, w: 0.42, t: 0.3, b: 0.25, e: 2.3 }, { z: -0.5, w: 0.6, t: 0.36, b: 0.28, e: 2.8 }, { z: 0.7, w: 0.74, t: 0.34, b: 0.27, e: 3 }, { z: 1.9, w: 0.7, t: 0.28, b: 0.24, e: 3 }, { z: 2.7, w: 0.56, t: 0.17, b: 0.16, e: 2.8 }, { z: 3.0, w: 0.12, t: 0.05, b: 0.05 }], 0, 40, 72),
    loft([{ z: -2.35, w: 0.02, t: 0.01, b: 0.04, y: 0.19 }, { z: -2.0, w: 0.17, t: 0.17, b: 0.1, y: 0.2 }, { z: -1.45, w: 0.235, t: 0.29, b: 0.1, y: 0.23 }, { z: -0.8, w: 0.21, t: 0.23, b: 0.1, y: 0.28 }, { z: -0.1, w: 0.06, t: 0.05, b: 0.1, y: 0.33 }], 2, 28, 36),
    loft([{ z: -0.75, w: 0.1, t: 0.1, b: 0.04, y: 0.3 }, { z: 0.2, w: 0.2, t: 0.12, b: 0.04, y: 0.32 }, { z: 1.6, w: 0.12, t: 0.06, b: 0.04, y: 0.3 }], 0, 20, 20),
  ];
  const pair = [
    // Intake and its dark mouth, then the engine.
    loft([{ x: 0.62, y: -0.05, z: -1.15, w: 0.17, t: 0.24, b: 0.24, e: 5 }, { x: 0.68, y: -0.05, z: -0.2, w: 0.24, t: 0.27, b: 0.25, e: 4 }, { x: 0.66, y: -0.02, z: 1.4, w: 0.27, t: 0.25, b: 0.24, e: 3 }, { x: 0.47, z: 2.75, w: 0.27, t: 0.24, b: 0.23 }], 0, 28, 30),
    loft([{ x: 0.62, y: -0.05, z: -1.152, w: 0.148, t: 0.215, b: 0.215, e: 5 }, { x: 0.62, y: -0.05, z: -1.15, w: 0.001, t: 0.001, b: 0.001, e: 5 }], 1, 24, 2),
    loft([{ x: 0.47, z: 2.7, w: 0.262, t: 0.235, b: 0.225 }, { x: 0.46, z: 3.0, w: 0.25, t: 0.23, b: 0.23 }, { x: 0.45, z: 3.3, w: 0.205, t: 0.2, b: 0.2 }, { x: 0.45, z: 3.301, w: 0.17, t: 0.165, b: 0.165 }, { x: 0.46, z: 3.05, w: 0.16, t: 0.16, b: 0.16 }], 1, 28, 26),
    loft([{ x: 0.46, z: 3.08, w: 0.165, t: 0.165, b: 0.165 }, { x: 0.46, z: 3.081, w: 0.001, t: 0.001, b: 0.001 }], 4, 24, 2),
    // Leading-edge root, wing, tail, canted fin.
    blade([0.4, 0.05, -2.0, 0.6], [0.95, 0.03, -0.35, 0.6], 0.05, [0, 1]),
    blade([0.6, 0.02, -0.55, 2.0], [3.05, -0.06, 1.35, 1.95], 0.085, [0, 1]),
    blade([0.55, 0.0, 2.0, 3.25], [1.75, -0.04, 2.95, 3.45], 0.05, [0, 1]),
    blade([0.66, 0.2, 1.15, 2.6], [1.18, 1.32, 2.15, 2.85], 0.045, [0.91, -0.42]),
    // Light strips along the wing and fin, wing-tip missile.
    blade([1.0, 0.045, -0.17, -0.11], [2.95, -0.02, 1.33, 1.39], 0.035, [0, 1], 3),
    blade([0.745, 0.3, 2.5, 2.55], [1.17, 1.22, 2.76, 2.8], 0.05, [0.91, -0.42], 3),
    loft([{ x: 3.1, y: -0.06, z: 0.7, w: 0.004, t: 0.004, b: 0.004 }, { x: 3.1, y: -0.06, z: 0.95, w: 0.045, t: 0.045, b: 0.045 }, { x: 3.1, y: -0.06, z: 2.2, w: 0.045, t: 0.045, b: 0.045 }], 1, 12, 10),
  ];
  built = mergeGeometries([...one, ...pair, ...pair.map(mirror)]);
  built.computeBoundingSphere();
  return built;
}

/** The evening sky in one direction, without the clouds: what the paint reflects. */
export const SKY = `
  vec3 sky(vec3 d){
    float sun = max(dot(d, normalize(vec3(0.1, 0.045, -1.0))), 0.0), h = max(d.y, 0.0);
    vec3 c = mix(vec3(0.02, 0.045, 0.36), vec3(0.002, 0.004, 0.022), smoothstep(0.0, 0.42, h));
    c = mix(c, vec3(0.85, 0.17, 0.035), exp(-h * 11.0) * (0.05 + 0.95 * pow(sun, 6.0)) * 0.8);
    return c + vec3(1.0, 0.5, 0.2) * (pow(sun, 90.0) * 0.28 + pow(sun, 1400.0) * 6.0);
  }`;

export const TONE = `
    c = (c * (2.51 * c + 0.03)) / (c * (2.43 * c + 0.59) + 0.14);
    gl_FragColor = vec4(c, 1.0);
    #include <colorspace_fragment>`;

export function jetMaterial(paint: string, light: string) {
  return new THREE.ShaderMaterial({
    uniforms: { uPaint: { value: new THREE.Color(paint) }, uLight: { value: new THREE.Color(light) }, uHurt: { value: 0 }, uBurn: { value: 0.6 } },
    vertexShader: `
      attribute float part; varying float vPart; varying vec3 vN, vV, vP;
      void main(){ vPart = part; vP = position; vec4 w = modelMatrix * vec4(position, 1.0); vV = cameraPosition - w.xyz; vN = mat3(modelMatrix) * normal; gl_Position = projectionMatrix * viewMatrix * w; }`,
    fragmentShader: `
      uniform vec3 uPaint, uLight; uniform float uHurt, uBurn; varying float vPart; varying vec3 vN, vV, vP;
      ${SKY}
      float seam(float v){ float w = fwidth(v) * 1.2; return smoothstep(w, 0.0, abs(fract(v) - 0.5) - 0.006); }
      void main(){
        vec3 n = normalize(vN), v = normalize(vV), r = reflect(-v, n); float part = floor(vPart + 0.5), f = max(dot(n, v), 0.0);
        vec3 base = uPaint; float gloss = 0.07;
        if (part == 0.0) {
          // Panels: seams, and each plate a shade of its own.
          vec2 q = vec2(abs(vP.x) * 1.35, vP.z * 1.1 + 0.3 * step(1.0, abs(vP.x)));
          float lines = max(seam(q.x), seam(q.y)) * smoothstep(0.35, 0.6, f);
          base *= 0.82 + 0.3 * fract(sin(dot(floor(q + 0.5), vec2(12.9, 78.2))) * 437.5);
          base *= 1.0 - 0.55 * lines;
          base = mix(base, uLight * 0.5, smoothstep(0.02, 0.0, abs(abs(vP.x) - 0.1)) * step(0.3, vP.y) * step(-0.4, vP.z) * step(vP.z, 1.5));
        }
        if (part == 1.0) { base = vec3(0.02, 0.022, 0.03); gloss = 0.16; }
        if (part == 2.0) { base = vec3(0.03, 0.012, 0.004); gloss = 0.35; }
        float sun = max(dot(n, normalize(vec3(0.25, 0.25, -1.0))), 0.0), top = 0.5 + 0.5 * n.y;
        vec3 c = base * (vec3(0.3, 0.38, 0.8) * top + vec3(0.12, 0.13, 0.3) + vec3(1.9, 0.85, 0.4) * sun + vec3(0.6, 0.66, 0.9) * max(dot(n, normalize(vec3(-0.35, 0.8, 0.5))), 0.0));
        float rim = pow(1.0 - f, 4.0);
        c += sky(vec3(r.x, abs(r.y), r.z)) * (gloss + (1.0 - gloss) * rim * 0.7);
        c += uLight * rim * 0.25;
        if (part == 3.0) c = uLight * 2.4;
        if (part == 4.0) c = mix(vec3(0.5, 0.7, 2.0), vec3(3.0, 2.4, 1.8), uBurn) * (0.4 + 0.7 * uBurn);
        c = mix(c, vec3(3.0, 2.2, 1.6), uHurt * 0.45);
        ${TONE}
      }`,
  });
}

/** Two flames behind the engines. */
export function flameGeometry() {
  const g = new THREE.CylinderGeometry(0.17, 0.02, 1, 16, 8, true);
  g.rotateX(-Math.PI / 2);
  g.translate(0, 0, 0.5);
  const a = g.clone().translate(0.46, 0, 0), b = g.translate(-0.46, 0, 0);
  return mergeGeometries([a, b]);
}

export function flameMaterial(color: string) {
  return new THREE.ShaderMaterial({
    transparent: true,
    depthWrite: false,
    side: THREE.DoubleSide,
    blending: THREE.AdditiveBlending,
    uniforms: { uTime: { value: 0 }, uColor: { value: new THREE.Color(color) } },
    vertexShader: `varying float vZ; varying vec3 vN, vV; void main(){ vZ = position.z; vec4 w = modelViewMatrix * vec4(position, 1.0); vN = normalMatrix * normal; vV = -w.xyz; gl_Position = projectionMatrix * w; }`,
    fragmentShader: `
      uniform float uTime; uniform vec3 uColor; varying float vZ; varying vec3 vN, vV;
      void main(){
        float soft = abs(dot(normalize(vN), normalize(vV))), fade = pow(1.0 - vZ, 1.6);
        float rings = 0.7 + 0.5 * sin(vZ * 34.0 - uTime * 30.0);
        gl_FragColor = vec4(mix(uColor, vec3(1.0, 0.95, 0.9), fade * fade * 0.8) * fade * rings * (0.25 + soft) * 1.6, 1.0);
        #include <colorspace_fragment>
      }`,
  });
}
