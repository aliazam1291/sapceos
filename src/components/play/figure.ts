import * as THREE from "three";
import { PAINTS } from "./paints";

/*
 * Ali's standing figure: geometry sculpted by tools/figure, lit in one shader
 * so it looks the same in the rings and on every page that shows him. His face
 * is projected from his own character picture, which the head was shaped on.
 */
const figureVert = `
  attribute vec4 extra;
  uniform float uTime, uWave, uLift; uniform vec2 uLook;
  varying vec3 vN, vW, vV, vP; varying float vPart, vOpen, vFront; varying vec2 vMore;
  vec3 turn(vec3 p, vec3 o, vec3 k, float a){ p -= o; float c = cos(a), s = sin(a); return o + p * c + cross(k, p) * s + k * dot(k, p) * (1.0 - c); }
  vec3 spin(vec3 n, vec3 k, float a){ return turn(n, vec3(0.0), k, a); }
  void main(){
    vec3 p = position, n = normal; vPart = extra.x; vOpen = extra.y; vMore = extra.zw; vP = position; vFront = normal.z;
    // Breathing.
    float chest = smoothstep(-1.7, -1.1, p.y) * smoothstep(-0.6, -0.85, p.y);
    p += n * chest * 0.005 * sin(uTime * 1.6);
    // The visor slides up and back over his hair.
    if (extra.x > 5.5 && extra.x < 7.5) {
      vec3 o = vec3(0.0, -0.36, -0.06);
      p = turn(p, o, vec3(1.0, 0.0, 0.0), -1.45 * uLift); n = spin(n, vec3(1.0, 0.0, 0.0), -1.45 * uLift);
      p.y += 0.1 * uLift; p.xz *= 1.0 + 0.1 * uLift;
    }
    // His head is drawn at the size of his picture; the body wants it smaller.
    if (extra.x > 3.5 && extra.x < 7.5) p = mix(vec3(0.015, -0.74, -0.02), p, 0.87);
    // The head looks at the pointer.
    float head = extra.x > 3.5 && extra.x < 7.5 ? smoothstep(-0.84, -0.6, position.y) : 0.0;
    vec3 neck = vec3(0.02, -0.68, -0.03);
    p = turn(p, neck, vec3(0.0, 1.0, 0.0), uLook.x * head); n = spin(n, vec3(0.0, 1.0, 0.0), uLook.x * head);
    p = turn(p, neck, vec3(1.0, 0.0, 0.0), uLook.y * head); n = spin(n, vec3(1.0, 0.0, 0.0), uLook.y * head);
    // His right arm comes up and waves from the elbow.
    float side = -(position.x - 0.01);
    float edge = mix(0.325, 0.37, clamp((-1.1 - position.y) * 2.5, 0.0, 1.0)) + 0.08 * smoothstep(-2.05, -2.2, position.y);
    edge -= 0.055 * smoothstep(-1.56, -1.64, position.y) * smoothstep(-1.86, -1.8, position.y);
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

// Light falling from the street lamps, which stand every 13 m on either side.
export const LAMPS = `
  float lampX(float i){ float side = mod(i, 2.0) > 0.5 ? 1.0 : -1.0; return 2.6 * sin((i + 0.5) * 13.0 / 104.0 * 6.2831853) + side * 3.85; }
  float pools(vec3 w){
    float i = floor(-w.z / 13.0), s = 0.0;
    for (int j = -1; j <= 1; j++) { float k = i + float(j); vec2 d = vec2(w.x - lampX(k), -w.z - (k + 0.5) * 13.0); s += exp(-dot(d, d) / 11.0); }
    return s * smoothstep(5.8, 4.5, w.y);
  }`;

/** Plain placement for the other sculpts, which share his light. */
const thingVert = `
  attribute vec4 extra;
  varying vec3 vN, vW, vV, vP, vIn; varying float vPart, vOpen, vFront; varying vec2 vMore;
  void main(){
    vP = position; vPart = extra.x; vOpen = extra.y; vMore = extra.zw; vFront = 0.0;
    vec4 w = modelMatrix * vec4(position, 1.0);
    vW = w.xyz; vV = cameraPosition - w.xyz; vN = mat3(modelMatrix) * normal; vIn = vV * mat3(modelMatrix);
    gl_Position = projectionMatrix * viewMatrix * w;
  }`;

const figureFrag = `
  uniform sampler2D uFace; uniform float uShow, uLift, uHas; varying vec3 vN, vW, vV, vP; varying float vPart, vOpen, vFront; varying vec2 vMore; uniform float uTime;
  float hash(vec3 p){ return fract(sin(dot(p, vec3(12.99, 78.23, 37.72))) * 43758.5); }
  float noise(vec3 p){ vec3 i = floor(p), f = fract(p); f = f*f*(3.0-2.0*f); vec2 e = vec2(0.0, 1.0);
    return mix(mix(mix(hash(i), hash(i+e.yxx), f.x), mix(hash(i+e.xyx), hash(i+e.yyx), f.x), f.y), mix(mix(hash(i+e.xxy), hash(i+e.yxy), f.x), mix(hash(i+e.xyy), hash(i+e.yyy), f.x), f.y), f.z); }
  // A dark room: one soft white panel above, blue light behind and low.
  vec3 room(vec3 r, float soft){
    vec3 c = mix(vec3(0.012, 0.016, 0.04), vec3(0.05, 0.07, 0.17), 0.5 + 0.5 * r.y);
    float top = smoothstep(0.55 - soft, 0.75 + soft, dot(r, normalize(vec3(0.35, 0.75, 0.6))));
    float strip = smoothstep(0.16 + soft, 0.06, abs(r.x + 0.62)) * smoothstep(-0.5, 0.1, r.y) * smoothstep(-0.3, 0.3, r.z);
    float back = smoothstep(0.1 - soft, 0.9, -r.z) ;
    return c + vec3(1.0, 0.98, 0.95) * top * 1.5 + vec3(0.45, 0.58, 1.0) * strip * 0.9 + vec3(0.1, 0.2, 1.0) * back * 1.3;
  }
  #ifdef THING
  uniform vec3 uPaint; uniform float uBrake; varying vec3 vIn;
  ${LAMPS}
  // The street as the paint sees it: lamps passing overhead, a lit skyline
  // all round, dark road below.
  vec3 street(vec3 r, float soft){
    vec3 c = mix(vec3(0.03, 0.07, 0.42), vec3(0.005, 0.008, 0.03), smoothstep(-0.02, 0.45, r.y));
    float az = atan(r.x, r.z) * 5.0, tall = 0.1 + 0.24 * fract(sin(floor(az) * 17.3) * 43.7);
    float block = smoothstep(tall + soft * 0.2, tall - soft * 0.2, r.y) * smoothstep(-0.03, 0.02, r.y);
    vec2 q = vec2(az * 4.0, r.y * 42.0);
    float on = step(0.66, fract(sin(dot(floor(q), vec2(12.9, 78.2))) * 437.5)) * smoothstep(0.45, 0.2, abs(fract(q.x) - 0.5)) * smoothstep(0.45, 0.2, abs(fract(q.y) - 0.5));
    c = mix(c, vec3(0.008, 0.013, 0.05) + vec3(0.5, 0.62, 1.0) * mix(on, 0.12, smoothstep(0.03, 0.2, soft)), block);
    c = mix(c, vec3(0.006, 0.009, 0.026) + vec3(0.1, 0.13, 0.2) * pools(vW + r * 2.0), smoothstep(0.0, -0.06, r.y));
    if (r.y > 0.03) {
      float t = (5.7 - vW.y) / r.y; vec3 p = vW + r * t; float i = floor(-p.z / 13.0);
      for (int j = -1; j <= 1; j++) { float k = i + float(j); vec2 d = vec2((p.x - lampX(k)) / (1.1 + soft * 5.0), (-p.z - (k + 0.5) * 13.0) / (0.75 + soft * 7.0)); c += vec3(0.75, 0.86, 1.0) * exp(-dot(d, d) * 1.4) * 5.0 * exp(-t * 0.03); }
    }
    return c;
  }
  // Through the glass: two seats and a lit dashboard, with the street beyond.
  vec3 cabin(){
    vec3 d = normalize(-vIn), c = street(-normalize(vV), 0.12) * 0.3 + vec3(0.002, 0.003, 0.01);
    float dz = abs(d.z) < 0.02 ? 0.02 : d.z;
    vec3 q = vP + d * max((-0.62 - vP.z) / dz, 0.0);
    float dash = step(q.y, 0.94) * step(0.0, (-0.62 - vP.z) / dz);
    c = mix(c, vec3(0.003, 0.004, 0.012) + vec3(0.1, 0.24, 1.0) * (smoothstep(0.012, 0.0, abs(q.y - 0.915)) + 0.8 * smoothstep(0.17, 0.15, abs(q.x)) * smoothstep(0.05, 0.04, abs(q.y - 0.84))), dash);
    for (int i = 0; i < 2; i++) {
      float z = (d.z < 0.0) == (i == 0) ? 0.28 : 1.0, t = (z - vP.z) / dz; if (t < 0.0) continue;
      q = vP + d * t; float x = abs(abs(q.x) - 0.35);
      float rest = pow(pow(x / 0.12, 4.0) + pow(abs(q.y - 1.045) / 0.05, 4.0), 0.25), back = pow(pow(x / 0.235, 4.0) + pow(max(q.y - 0.7, 0.0) / 0.26, 4.0), 0.25), e = pow(min(rest, back), 6.0);
      c = mix(c, vec3(0.007, 0.01, 0.026) + vec3(0.02, 0.05, 0.24) * e * 0.6, smoothstep(1.06, 0.96, min(rest, back)));
    }
    return c;
  }
  #endif
  void main(){
    // He is built from the boots up; the raised visor dissolves.
    float line = vP.y + 4.3 - uShow * 4.5;
    if (line > 0.0) discard;
    float grain = fract(sin(dot(floor(gl_FragCoord.xy), vec2(12.9898, 78.233))) * 43758.5453);
    if (vPart > 5.5 && vPart < 7.5 && grain < smoothstep(0.35, 0.95, uLift)) discard;
    vec3 n = normalize(vN), v = normalize(vV), r = reflect(-v, n);
    float part = floor(vPart + 0.5), ao = vOpen * vOpen * 0.85 + 0.15;
    vec3 base = vec3(0.009, 0.01, 0.015); float gloss = 0.03, soft = 0.45;
    if (part == 1.0) { base = vec3(0.016, 0.018, 0.026); gloss = 0.075; soft = 0.16; }
    #ifndef THING
    // One orange band on his upper arm, the colour of his car.
    if (part == 1.0 && vP.x < -0.36 && abs(vP.y + 1.33) < 0.034) base = vec3(0.75, 0.13, 0.02);
    #endif
    if (part == 2.0) { base = vec3(0.045, 0.049, 0.065); gloss = 0.24; soft = 0.14; }
    #ifndef THING
    // The scarf: a coarse twill.
    if (part == 9.0) { base = vec3(0.03, 0.034, 0.05) * (0.6 + 0.8 * step(0.5, fract((vP.y + vP.x) * 46.0))) * (0.75 + 0.5 * noise(vP * 60.0)); gloss = 0.006; soft = 0.6; }
    #endif
    if (part == 6.0) { base = vec3(0.004, 0.005, 0.01); gloss = 0.3; soft = 0.03; }
    if (part == 4.0) { base = vec3(0.56, 0.3, 0.19); gloss = 0.03; }
    float edge = smoothstep(0.1, 0.55, vMore.x) * smoothstep(0.25, 0.6, noise(vP * 34.0) + 0.2);
    float grain2 = noise(vP * vec3(90.0, 90.0, 90.0));
    if (part < 3.0) { base *= 0.8 + 0.4 * grain2; gloss *= 0.75 + 0.5 * noise(vP * 13.0); }
    // Cloth has a weave, plates wear at their edges.
    if (part == 0.0) base *= 0.75 + 0.5 * step(0.5, fract(vP.y * 60.0)) * step(0.5, fract((vP.x + vP.z) * 60.0));
    if (part == 1.0) { base = mix(base, vec3(0.11, 0.12, 0.15), edge); gloss = mix(gloss, 0.5, edge); }
    float strand = 0.0;
    if (part == 5.0) {
      strand = noise(vec3(vMore.x * 7.0, vP.y * 3.0, vP.x * 3.0)) * 0.7 + noise(vec3(vMore.x * 17.0, vP.y * 5.0, vP.z * 5.0)) * 0.3;
      base = mix(vec3(0.008, 0.0045, 0.0035), vec3(0.046, 0.025, 0.016), strand * strand * 1.3); gloss = 0.015 + 0.05 * strand; soft = 0.25;
    }
    if (part == 10.0) { base = vec3(0.01, 0.02, 0.1); gloss = 0.06; soft = 0.05; }
    #ifdef THING
    if (part == 6.0) { base = vec3(0.006, 0.009, 0.022); gloss = 0.07; soft = 0.03; }
    #endif
    #ifdef THING
    // Metallic paint under lacquer: full colour facing you, deep at the edges.
    if (part == 8.0) { float f = max(dot(n, v), 0.0); base = uPaint * (0.34 + 0.78 * f * f); gloss = 0.085; soft = 0.06; }
    #endif
    float lit = 1.0;
    if (part == 4.0) {
      vec4 f = texture2D(uFace, vec2((vP.x + 0.6) / 1.199, 1.0 + vP.y / 1.312));
      float on = f.a * uHas * smoothstep(-0.02, 0.07, vP.z) * smoothstep(-0.05, 0.3, vFront);
      on *= smoothstep(-0.66, -0.6, vP.y);
      float teal = clamp((min(f.g, f.b) - f.r) * 2.2, 0.0, 1.0);
      f.rgb = mix(f.rgb, vec3(f.r * 0.5 + 0.04, f.g * 0.45, f.b * 1.1), teal);
      base = mix(base, f.rgb, on);
      // The picture already carries its own light.
      lit = 1.0 - 0.55 * on;
    }
    float sun = part == 4.0 ? 0.6 + 0.4 * vMore.y : vMore.y;
    float key = max(dot(n, normalize(vec3(0.45, 0.6, 0.75))), 0.0) * sun;
    float fill = 0.5 + 0.5 * n.y;
    float rim = pow(1.0 - max(dot(n, v), 0.0), 3.0) * (part == 5.0 ? 0.22 : 1.0);
    vec3 c = base * mix(vec3(0.95), vec3(0.32, 0.38, 0.6) * (0.6 + fill) + vec3(1.0, 0.97, 0.92) * key * 2.1, lit) * mix(ao, 1.0, (1.0 - lit) * 0.6);
    float fres = gloss + (1.0 - gloss) * pow(1.0 - max(dot(n, v), 0.0), 5.0) * (part == 4.0 ? 0.15 : part == 5.0 ? 0.08 : 0.6);
    #ifdef THING
    c = base * ao * (0.5 + 0.35 * fill + 1.5 * pools(vW) * max(n.y * 0.7 + 0.3, 0.0) + 0.5 * key * vec3(0.8, 0.88, 1.0));
    fres = gloss + (1.0 - gloss) * pow(1.0 - max(dot(n, v), 0.0), 5.0) * 0.85;
    if (part == 6.0) c = cabin();
    c += street(r, soft) * fres * (0.35 + 0.65 * ao) * (part == 0.0 ? 0.4 : 1.0);
    // The sky is a broad soft light along every upper edge.
    if (part == 8.0) c += (uPaint * 0.8 + 0.06) * vec3(0.5, 0.66, 1.0) * smoothstep(0.35, 1.0, n.y) * 0.5 * ao;
    rim *= 0.12;
    // The tail light colours the paint beside it.
    if (part == 8.0 || part == 0.0) c += vec3(0.5, 0.012, 0.01) * smoothstep(1.8, 2.25, vP.z) * exp(-abs(vP.y - 0.8) * 20.0) * 0.25 * uBrake;
    #else
    c += room(r, soft) * fres * ao * (0.45 + 0.55 * sun) * (part == 6.0 ? 1.0 : 0.8);
    #endif
    c += vec3(0.08, 0.17, 1.0) * rim * ao * (0.35 + 0.65 * smoothstep(0.2, -0.7, n.z)) * 1.1;
    #ifdef THING
    if (part == 9.0) c = vec3(1.9, 0.05, 0.03) * uBrake;
    #endif
    if (part == 3.0 || part == 7.0) c = vec3(0.16, 0.34, 1.0) * 1.5 + 0.32 * max(dot(n, v), 0.0);
    // The floor lights his boots.
    c += vec3(0.05, 0.1, 0.6) * smoothstep(-3.0, -4.2, vP.y) * (0.5 - 0.5 * n.y) * 0.35;
    c += vec3(0.25, 0.42, 1.0) * smoothstep(-0.14, 0.0, line) * step(uShow, 0.999);
    #ifdef THING
    c = (c * (2.51 * c + 0.03)) / (c * (2.43 * c + 0.59) + 0.14);
    #endif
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

/** For the car and its wheels. */
export function thingMaterial() {
  const m = figureMaterial();
  m.vertexShader = thingVert;
  m.defines = { THING: 1 };
  m.uniforms.uShow.value = 9;
  m.uniforms.uPaint = { value: new THREE.Color(PAINTS[0].color) };
  m.uniforms.uBrake = { value: 1 };
  return m;
}

/** Feet to hair is 4.2 units; the origin is the top of his head. */
export const FIGURE_HEIGHT = 4.18;

const files: Record<string, Promise<ArrayBuffer>> = {};
export async function sculpt(name: string) {
  const file = (files[name] ??= fetch(`/figure/${name}.bin.gz`).then((r) => {
    if (!r.ok || !r.body) throw new Error("The figure did not load");
    return new Response(r.body.pipeThrough(new DecompressionStream("gzip"))).arrayBuffer();
  }));
  file.catch(() => delete files[name]);
  const buf = await file;
  const [nv, ni] = new Uint32Array(buf, 0, 2);
  const index = new Uint32Array(ni), pos = new Float32Array(nv * 3), nor = new Int16Array(nv * 4), extra = new Float32Array(nv * 4);
  const fine = 32767 / (name === "ali" ? 127 : 4000);
  let at = 8;
  const read = (src: ArrayLike<number>, n: number, set: (i: number, v: number) => void, wrap: (v: number) => number = (v) => v) => {
    for (let i = 0, v = 0; i < n; i++) set(i, (v = wrap(v + src[i])));
  };
  read(new Int32Array(buf, at, ni), ni, (i, v) => (index[i] = v));
  at += ni * 4;
  for (let a = 0; a < 3; a++, at += nv * 2) read(new Int16Array(buf, at, nv), nv, (i, v) => (pos[i * 3 + a] = v / 7000), (v) => (v << 16) >> 16);
  const byte = (v: number) => (v << 24) >> 24;
  for (let a = 0; a < 3; a++, at += nv * 2) read(new Int16Array(buf, at, nv), nv, (i, v) => (nor[i * 4 + a] = v * fine), (v) => (v << 16) >> 16);
  read(new Int8Array(buf, at, nv), nv, (i, v) => (extra[i * 4] = v), byte);
  at += nv;
  for (let a = 1; a < 4; a++, at += nv) read(new Int8Array(buf, at, nv), nv, (i, v) => (extra[i * 4 + a] = v / 127), byte);
  const g = new THREE.BufferGeometry();
  g.setIndex(new THREE.BufferAttribute(index, 1));
  g.setAttribute("position", new THREE.BufferAttribute(pos, 3));
  g.setAttribute("normal", new THREE.InterleavedBufferAttribute(new THREE.InterleavedBuffer(nor, 4), 3, 0, true));
  g.setAttribute("extra", new THREE.BufferAttribute(extra, 4));
  g.computeBoundingSphere();
  g.boundingSphere!.radius += 0.6;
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
