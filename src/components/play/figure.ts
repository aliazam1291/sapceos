import * as THREE from "three";

/*
 * Ali's standing figure: geometry sculpted by tools/figure, lit in one shader
 * so it looks the same in the rings and on every page that shows him. His face
 * is projected from his own character picture, which the head was shaped on.
 */
const figureVert = `
  attribute vec2 extra;
  uniform float uTime, uWave, uLift; uniform vec2 uLook;
  varying vec3 vN, vW, vV, vP; varying float vPart, vOpen, vFront;
  vec3 turn(vec3 p, vec3 o, vec3 k, float a){ p -= o; float c = cos(a), s = sin(a); return o + p * c + cross(k, p) * s + k * dot(k, p) * (1.0 - c); }
  vec3 spin(vec3 n, vec3 k, float a){ return turn(n, vec3(0.0), k, a); }
  void main(){
    vec3 p = position, n = normal; vPart = extra.x; vOpen = extra.y; vP = position; vFront = normal.z;
    // Breathing.
    float chest = smoothstep(-1.7, -1.1, p.y) * smoothstep(-0.6, -0.85, p.y);
    p += n * chest * 0.005 * sin(uTime * 1.6);
    // The visor slides up and back over his hair.
    if (extra.x > 5.5) {
      vec3 o = vec3(0.0, -0.36, -0.06);
      p = turn(p, o, vec3(1.0, 0.0, 0.0), -1.45 * uLift); n = spin(n, vec3(1.0, 0.0, 0.0), -1.45 * uLift);
      p.y += 0.1 * uLift; p.xz *= 1.0 + 0.1 * uLift;
    }
    // The head looks at the pointer.
    float head = extra.x > 3.5 ? smoothstep(-0.84, -0.6, position.y) : 0.0;
    vec3 neck = vec3(0.02, -0.68, -0.03);
    p = turn(p, neck, vec3(0.0, 1.0, 0.0), uLook.x * head); n = spin(n, vec3(0.0, 1.0, 0.0), uLook.x * head);
    p = turn(p, neck, vec3(1.0, 0.0, 0.0), uLook.y * head); n = spin(n, vec3(1.0, 0.0, 0.0), uLook.y * head);
    // His right arm comes up and waves from the elbow.
    float side = -(position.x - 0.01);
    float edge = mix(0.325, 0.37, clamp((-1.1 - position.y) * 2.5, 0.0, 1.0)) + 0.08 * smoothstep(-2.05, -2.2, position.y);
    float arm = smoothstep(edge, edge + 0.015, side) * smoothstep(-0.86, -0.98, position.y) * step(-2.5, position.y) * step(extra.x, 3.5);
    if (arm > 0.0 && uWave > 0.0) {
      vec3 z = vec3(0.0, 0.0, 1.0);
      float fore = smoothstep(-1.58, -1.7, position.y) * uWave * arm;
      // The palm turns to face you.
      float palm = -1.35 * uWave * smoothstep(-1.95, -2.12, position.y);
      p = turn(p, vec3(-0.56, 0.0, 0.07), vec3(0.0, 1.0, 0.0), palm); n = spin(n, vec3(0.0, 1.0, 0.0), palm);
      float a = -(2.15 + 0.22 * sin(uTime * 6.0)) * fore;
      p = turn(p, vec3(-0.525, -1.63, -0.05), z, a); n = spin(n, z, a);
      float up = -0.55 * uWave * arm;
      p = turn(p, vec3(-0.445, -1.0, -0.01), z, up); n = spin(n, z, up);
    }
    vec4 w = modelMatrix * vec4(p, 1.0);
    vW = w.xyz; vV = cameraPosition - w.xyz; vN = mat3(modelMatrix) * n;
    gl_Position = projectionMatrix * viewMatrix * w;
  }`;

const figureFrag = `
  uniform sampler2D uFace; uniform float uShow, uLift, uHas; varying vec3 vN, vW, vV, vP; varying float vPart, vOpen, vFront;
  // A dark room: one soft white panel above, blue light behind and low.
  vec3 room(vec3 r, float soft){
    vec3 c = mix(vec3(0.012, 0.016, 0.04), vec3(0.05, 0.07, 0.17), 0.5 + 0.5 * r.y);
    float top = smoothstep(0.55 - soft, 0.75 + soft, dot(r, normalize(vec3(0.35, 0.75, 0.6))));
    float strip = smoothstep(0.16 + soft, 0.06, abs(r.x + 0.62)) * smoothstep(-0.5, 0.1, r.y) * smoothstep(-0.3, 0.3, r.z);
    float back = smoothstep(0.1 - soft, 0.9, -r.z) ;
    return c + vec3(1.0, 0.98, 0.95) * top * 1.5 + vec3(0.45, 0.58, 1.0) * strip * 0.9 + vec3(0.1, 0.2, 1.0) * back * 1.3;
  }
  void main(){
    // He is built from the boots up; the raised visor dissolves.
    float line = vP.y + 4.3 - uShow * 4.5;
    if (line > 0.0) discard;
    float grain = fract(sin(dot(floor(gl_FragCoord.xy), vec2(12.9898, 78.233))) * 43758.5453);
    if (vPart > 5.5 && grain < smoothstep(0.35, 0.95, uLift)) discard;
    vec3 n = normalize(vN), v = normalize(vV), r = reflect(-v, n);
    float part = floor(vPart + 0.5), ao = vOpen * vOpen * 0.85 + 0.15;
    vec3 base = vec3(0.009, 0.01, 0.015); float gloss = 0.03, soft = 0.45;
    if (part == 1.0) { base = vec3(0.02, 0.022, 0.032); gloss = 0.1; soft = 0.14; }
    if (part == 2.0) { base = vec3(0.07, 0.075, 0.095); gloss = 0.3; soft = 0.12; }
    if (part == 6.0) { base = vec3(0.004, 0.005, 0.01); gloss = 0.3; soft = 0.03; }
    if (part == 4.0) { base = vec3(0.56, 0.3, 0.19); gloss = 0.03; }
    if (part == 5.0) { base = vec3(0.028, 0.017, 0.013); gloss = 0.07; soft = 0.35; }
    float lit = 1.0;
    if (part == 4.0 || part == 5.0) {
      vec4 f = texture2D(uFace, vec2((vP.x + 0.6) / 1.199, 1.0 + vP.y / 1.312));
      float on = f.a * uHas * smoothstep(-0.02, 0.07, vP.z) * smoothstep(-0.05, 0.3, vFront);
      float skin = smoothstep(0.1, 0.22, f.r);
      if (part == 5.0) on *= 1.0 - skin; else on *= smoothstep(-0.66, -0.6, vP.y);
      float teal = clamp((min(f.g, f.b) - f.r) * 2.2, 0.0, 1.0);
      f.rgb = mix(f.rgb, vec3(f.r * 0.5 + 0.04, f.g * 0.45, f.b * 1.1), teal);
      base = mix(base, f.rgb, on);
      // The picture already carries its own light.
      lit = 1.0 - 0.55 * on;
    }
    float key = max(dot(n, normalize(vec3(0.45, 0.6, 0.75))), 0.0);
    float fill = 0.5 + 0.5 * n.y;
    float rim = pow(1.0 - max(dot(n, v), 0.0), 3.0) * (part == 5.0 ? 0.45 : 1.0);
    vec3 c = base * mix(vec3(0.95), vec3(0.32, 0.38, 0.6) * (0.6 + fill) + vec3(1.0, 0.97, 0.92) * key * 2.1, lit) * mix(ao, 1.0, (1.0 - lit) * 0.6);
    float fres = gloss + (1.0 - gloss) * pow(1.0 - max(dot(n, v), 0.0), 5.0) * (part == 4.0 ? 0.15 : 0.6);
    c += room(r, soft) * fres * ao * (part == 6.0 ? 1.0 : 0.8);
    c += vec3(0.08, 0.17, 1.0) * rim * ao * (0.35 + 0.65 * smoothstep(0.2, -0.7, n.z)) * 1.1;
    if (part == 3.0 || part == 7.0) c = vec3(0.16, 0.34, 1.0) * 1.5 + 0.32 * max(dot(n, v), 0.0);
    // The floor lights his boots.
    c += vec3(0.05, 0.1, 0.6) * smoothstep(-3.0, -4.2, vP.y) * (0.5 - 0.5 * n.y) * 0.35;
    c += vec3(0.25, 0.42, 1.0) * smoothstep(-0.14, 0.0, line) * step(uShow, 0.999);
    gl_FragColor = vec4(c, 1.0);
    #include <colorspace_fragment>
  }`;

export type FigureUniforms = { uTime: { value: number }; uWave: { value: number }; uLift: { value: number }; uLook: { value: THREE.Vector2 }; uShow: { value: number }; uHas: { value: number }; uFace: { value: THREE.Texture | null } };

export function figureMaterial() {
  return new THREE.ShaderMaterial({
    vertexShader: figureVert,
    fragmentShader: figureFrag,
    uniforms: { uTime: { value: 0 }, uWave: { value: 0 }, uLift: { value: 0 }, uLook: { value: new THREE.Vector2() }, uShow: { value: 1 }, uHas: { value: 0 }, uFace: { value: null } } satisfies FigureUniforms,
  });
}

/** Feet to hair is 4.2 units; the origin is the top of his head. */
export const FIGURE_HEIGHT = 4.18;

let file: Promise<ArrayBuffer> | null = null;
export async function figureGeometry() {
  file ??= fetch("/figure/ali.bin.gz").then((r) => {
    if (!r.ok || !r.body) throw new Error("The figure did not load");
    return new Response(r.body.pipeThrough(new DecompressionStream("gzip"))).arrayBuffer();
  });
  file.catch(() => (file = null));
  const buf = await file;
  const [nv, ni] = new Uint32Array(buf, 0, 2);
  const index = new Uint32Array(ni), pos = new Float32Array(nv * 3), nor = new Int8Array(nv * 4), extra = new Float32Array(nv * 2);
  let at = 8;
  const read = (src: ArrayLike<number>, n: number, set: (i: number, v: number) => void, wrap: (v: number) => number = (v) => v) => {
    for (let i = 0, v = 0; i < n; i++) set(i, (v = wrap(v + src[i])));
  };
  read(new Int32Array(buf, at, ni), ni, (i, v) => (index[i] = v));
  at += ni * 4;
  for (let a = 0; a < 3; a++, at += nv * 2) read(new Int16Array(buf, at, nv), nv, (i, v) => (pos[i * 3 + a] = v / 7000), (v) => (v << 16) >> 16);
  const byte = (v: number) => (v << 24) >> 24;
  read(new Int8Array(buf, at, nv), nv, (i, v) => (extra[i * 2] = v), byte);
  at += nv;
  for (let a = 0; a < 3; a++, at += nv) read(new Int8Array(buf, at, nv), nv, (i, v) => (nor[i * 4 + a] = v), byte);
  read(new Int8Array(buf, at, nv), nv, (i, v) => (extra[i * 2 + 1] = v / 127), byte);
  const g = new THREE.BufferGeometry();
  g.setIndex(new THREE.BufferAttribute(index, 1));
  g.setAttribute("position", new THREE.BufferAttribute(pos, 3));
  g.setAttribute("normal", new THREE.InterleavedBufferAttribute(new THREE.InterleavedBuffer(nor, 4), 3, 0, true));
  g.setAttribute("extra", new THREE.BufferAttribute(extra, 2));
  g.boundingSphere = new THREE.Sphere(new THREE.Vector3(0, -2.1, 0), 2.6);
  return g;
}

/** The lit pad he stands on, with his shadow in the middle. */
export function padMaterial() {
  return new THREE.ShaderMaterial({
    transparent: true,
    depthWrite: false,
    uniforms: { uTime: { value: 0 }, uShow: { value: 1 } },
    vertexShader: `varying vec2 vUv; void main(){ vUv = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }`,
    fragmentShader: `
      uniform float uTime, uShow; varying vec2 vUv;
      void main(){
        float r = length(vUv - 0.5) * 2.0;
        float ring = smoothstep(0.022, 0.0, abs(r - 0.74)) + 0.45 * smoothstep(0.012, 0.0, abs(r - 0.86));
        float wave = smoothstep(0.05, 0.0, abs(r - mix(0.74, 1.0, fract(uTime * 0.25)))) * (1.0 - fract(uTime * 0.25)) * 0.5;
        float disc = smoothstep(0.75, 0.73, r);
        vec3 c = vec3(0.008, 0.014, 0.06) + vec3(0.03, 0.07, 0.5) * smoothstep(0.25, 0.75, r) * disc + vec3(0.2, 0.36, 1.0) * (ring + wave);
        float a = max(disc * 0.92, ring + wave + 0.35 * smoothstep(1.0, 0.74, r) * (1.0 - disc));
        gl_FragColor = vec4(c, a * uShow);
        #include <colorspace_fragment>
      }`,
  });
}
