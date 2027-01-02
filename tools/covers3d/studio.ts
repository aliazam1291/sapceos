/* The photo studio the covers are shot in: a dark stage with a coloured light
 * behind, strips of light to reflect, and a polished floor. It is sampled many
 * times over, so shadows, edges and reflections come out soft. */
import * as THREE from "three";
import { RoundedBoxGeometry } from "three/examples/jsm/geometries/RoundedBoxGeometry.js";
import { TextGeometry } from "three/examples/jsm/geometries/TextGeometry.js";
import { Font } from "three/examples/jsm/loaders/FontLoader.js";
import { Reflector } from "three/examples/jsm/objects/Reflector.js";
import geist from "./geist.json";

export const W = 1200, H = 796;
export const C = { blue: "#2f4dff", sky: "#8ea2ff", navy: "#131c4a", ink: "#0a1030", white: "#f4f5ff", orange: "#ff6a2b", peach: "#ffb08a", grey: "#b9c2e4" };
export type Tone = "blue" | "white" | "navy" | "orange";
/** The light behind, the light round the edges, and the room's own colour. */
const light: Record<Tone, { back: string; edge: string; air: string }> = {
  blue: { back: "#2a50ff", edge: "#7fa0ff", air: "#050a24" },
  white: { back: "#8fa8ff", edge: "#ffffff", air: "#0a1028" },
  navy: { back: "#5a35ff", edge: "#a48cff", air: "#080620" },
  orange: { back: "#ff5a1c", edge: "#ffa060", air: "#170813" },
};

const gl = new THREE.WebGLRenderer({ antialias: false, preserveDrawingBuffer: true });
gl.setSize(W, H);
gl.shadowMap.enabled = true;
gl.shadowMap.type = THREE.PCFShadowMap;
gl.domElement.id = "shot";
/** What shiny things see: a dark room with long strips of light. */
const room = (tone: Tone) => {
  const scene = new THREE.Scene(), l = light[tone], pm = new THREE.PMREMGenerator(gl);
  const panel = (w: number, h: number, at: [number, number, number], color: string, power: number) => {
    const m = new THREE.Mesh(new THREE.PlaneGeometry(w, h), new THREE.MeshBasicMaterial({ color: new THREE.Color(color).multiplyScalar(power), side: THREE.DoubleSide }));
    m.position.set(...at);
    m.lookAt(0, 0, 0);
    scene.add(m);
  };
  scene.background = new THREE.Color(l.air).multiplyScalar(1.6);
  panel(9, 2.2, [-3, 9, 3], "#fff4ea", 9);
  panel(1.1, 9, [-9, 3, 2], "#eef2ff", 8);
  panel(1.6, 9, [9, 3, -2], l.edge, 10);
  panel(16, 5, [0, 3, -10], l.back, 2.2);
  panel(5, 0.5, [4, 4, 9], "#ffffff", 5);
  panel(0.7, 8, [-4.5, 2, 9], "#dfe6ff", 2.6);
  panel(12, 3, [0, 1.2, 12], l.edge, 0.5);
  return pm.fromScene(scene, 0.015).texture;
};
const font = new Font(geist as never);

type Look = { rough?: number; metal?: number; coat?: number; glass?: boolean; glow?: number };
/** Each colour is a material of its own: porcelain, anodised metal, frosted glass, black chrome, lacquer. */
const kinds: Record<string, THREE.MeshPhysicalMaterialParameters> = {
  [C.white]: { color: "#e9ebf7", roughness: 0.24, clearcoat: 1, clearcoatRoughness: 0.06 },
  [C.blue]: { color: "#3f63ff", metalness: 0.9, roughness: 0.26, clearcoat: 0.6, clearcoatRoughness: 0.1 },
  [C.sky]: { color: "#e4eaff", roughness: 0.13, transmission: 1, thickness: 0.6, ior: 1.45, dispersion: 2, iridescence: 1, iridescenceIOR: 1.6, iridescenceThicknessRange: [180, 420], emissive: new THREE.Color("#4a68ff"), emissiveIntensity: 0.14, attenuationColor: new THREE.Color("#8ea6ff"), attenuationDistance: 3.5, clearcoat: 1, clearcoatRoughness: 0.03 },
  [C.navy]: { color: "#6f7ba6", metalness: 1, roughness: 0.24 },
  [C.ink]: { color: "#8d96b4", metalness: 1, roughness: 0.17 },
  [C.orange]: { color: "#ff7a3c", metalness: 0.8, roughness: 0.27, clearcoat: 0.7, clearcoatRoughness: 0.08, emissive: new THREE.Color("#ff3a00"), emissiveIntensity: 0.1 },
  [C.peach]: { color: "#ffa27a", roughness: 0.25, clearcoat: 1, emissive: new THREE.Color("#ff5a1c"), emissiveIntensity: 0.15 },
  [C.grey]: { color: "#8d97bd", roughness: 0.4 },
};
export const mat = (color: string, o: Look = {}) =>
  new THREE.MeshPhysicalMaterial({
    color, roughness: 0.3, clearcoat: 0.5,
    ...kinds[color],
    ...(o.rough === undefined || kinds[color]?.transmission ? {} : { roughness: o.rough }),
    ...(o.metal ? { metalness: 1, roughness: 0.22 } : {}),
    ...(o.glow ? { color: "#000000", emissive: new THREE.Color(color), emissiveIntensity: o.glow * 3.2, transmission: 0, metalness: 0 } : {}),
    ...(o.glass ? { color: "#eef2ff", metalness: 0, roughness: 0.02, transmission: 1, thickness: 0.35, ior: 1.3, clearcoat: 1, clearcoatRoughness: 0, attenuationDistance: 9, attenuationColor: new THREE.Color("#a9bcff"), emissiveIntensity: 0 } : {}),
  });
type At = { at?: [number, number, number]; turn?: [number, number, number] };
const place = <T extends THREE.Object3D>(m: T, o: At = {}) => {
  if (o.at) m.position.set(...o.at);
  if (o.turn) m.rotation.set(...o.turn);
  return m;
};
const mesh = (g: THREE.BufferGeometry, color: string, o: At & Look = {}) => {
  const m = place(new THREE.Mesh(g, mat(color, o)), o);
  m.castShadow = !o.glass && !o.glow;
  m.receiveShadow = true;
  return m;
};
/** Stands on the floor unless told otherwise. */
export const box = (w: number, h: number, d: number, color: string, o: At & Look & { r?: number } = {}) => mesh(new RoundedBoxGeometry(w, h, d, 6, Math.min(o.r ?? 0.14, w / 2.01, h / 2.01, d / 2.01)), color, { at: [0, h / 2, 0], ...o });
export const ball = (r: number, color: string, o: At & Look = {}) => mesh(new THREE.SphereGeometry(r, 64, 48), color, { at: [0, r, 0], ...o });
export const can = (r: number, h: number, color: string, o: At & Look & { bevel?: number } = {}) => {
  const b = Math.min(o.bevel ?? 0.07, h / 2.01), p: THREE.Vector2[] = [new THREE.Vector2(0, -h / 2)];
  for (const [cy, from] of [[-h / 2 + b, -Math.PI / 2], [h / 2 - b, 0]]) for (let i = 0; i <= 8; i++) p.push(new THREE.Vector2(r - b + Math.cos(from + (i / 8) * (Math.PI / 2)) * b, cy + Math.sin(from + (i / 8) * (Math.PI / 2)) * b));
  p.push(new THREE.Vector2(0, h / 2));
  return mesh(new THREE.LatheGeometry(p, 72), color, { at: [0, h / 2, 0], ...o });
};
export const ring = (r: number, t: number, color: string, o: At & Look = {}) => mesh(new THREE.TorusGeometry(r, t, 32, 96), color, o);
export const tube = (pts: [number, number, number][], r: number, color: string, o: At & Look & { closed?: boolean } = {}) => mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts.map((p) => new THREE.Vector3(...p)), o.closed), pts.length * 24, r, 20, o.closed), color, o);
/** Letters that stand on the floor; `at` is the left foot, or their middle with `mid`. */
export const word = (s: string, size: number, color: string, o: At & Look & { deep?: number; mid?: boolean } = {}) => {
  const g = new TextGeometry(s, { font, size, depth: o.deep ?? size * 0.28, curveSegments: 14, bevelEnabled: true, bevelThickness: size * 0.03, bevelSize: size * 0.018, bevelSegments: 5 } as never);
  g.computeBoundingBox();
  g.translate(-g.boundingBox!.min.x, -g.boundingBox!.min.y, 0);
  if (o.mid) g.center();
  return mesh(g, color, o);
};
/** Turned on a wheel: radius, height pairs from the foot up. */
export const turned = (p: [number, number][], color: string, o: At & Look = {}) => mesh(new THREE.LatheGeometry(new THREE.SplineCurve(p.map((q) => new THREE.Vector2(...q))).getPoints(80), 80), color, o);
export const cut = (shape: THREE.Shape, depth: number, color: string, o: At & Look & { bevel?: number } = {}) => {
  const b = o.bevel ?? 0.06;
  return mesh(new THREE.ExtrudeGeometry(shape, { depth, bevelEnabled: true, bevelSize: b, bevelThickness: b, bevelSegments: 6, curveSegments: 32 }), color, o);
};
export const set = (o: At, ...kids: THREE.Object3D[]) => place(new THREE.Group().add(...kids), o);
export const many = <T,>(n: number, f: (i: number) => T) => Array.from({ length: n }, (_, i) => f(i));
/** A picture on a lit screen. */
export const screen = async (src: string, w: number, h: number, o: At = {}) => {
  const t = await new THREE.TextureLoader().loadAsync(src);
  t.colorSpace = THREE.SRGBColorSpace;
  t.anisotropy = 16;
  const img = t.image as HTMLImageElement, a = w / h, b = img.width / img.height;
  if (b > a) { t.repeat.set(a / b, 1); t.offset.set((1 - a / b) / 2, 0); } else { t.repeat.set(1, b / a); t.offset.set(0, 1 - b / a); }
  const face = new THREE.Mesh(new THREE.PlaneGeometry(w, h), new THREE.MeshBasicMaterial({ map: t, toneMapped: false, color: new THREE.Color(0.62, 0.62, 0.62) }));
  face.position.z = 0.101;
  return set(o, box(w + 0.16, h + 0.16, 0.2, "#0b0f22", { at: [0, 0, 0], r: 0.09, rough: 0.25 }), face);
};

export type Shot = { tone: Tone; things: THREE.Object3D[]; eye?: [number, number, number]; look?: [number, number, number]; fov?: number };

const quad = new THREE.Mesh(new THREE.PlaneGeometry(2, 2)), flat = new THREE.OrthographicCamera(-1, 1, 1, -1, 0, 1), stage = new THREE.Scene().add(quad);
const pass = (fragmentShader: string, more: THREE.ShaderMaterialParameters = {}) => new THREE.ShaderMaterial({ uniforms: { t: { value: null }, n: { value: 1 } }, vertexShader: "varying vec2 u; void main(){ u = uv; gl_Position = vec4(position.xy, 0.0, 1.0); }", fragmentShader, depthTest: false, depthWrite: false, ...more });
const add = pass("varying vec2 u; uniform sampler2D t; void main(){ gl_FragColor = vec4(min(texture2D(t, u).rgb, vec3(12.0)), 1.0); }", { blending: THREE.CustomBlending, blendSrc: THREE.OneFactor, blendDst: THREE.OneFactor, transparent: true });
const keep = pass("varying vec2 u; uniform sampler2D t; uniform float n; void main(){ gl_FragColor = vec4(texture2D(t, u).rgb / n, 1.0); }");
const show = pass(`varying vec2 u; uniform sampler2D t;
  vec3 wide(float l){ vec2 e = exp2(l) / vec2(${W}.0, ${H}.0); vec3 s = vec3(0.0); float w = 0.0;
    for (int x = -2; x <= 2; x++) for (int y = -2; y <= 2; y++) { float k = exp(-float(x * x + y * y) * 0.5); s += k * max(textureLod(t, u + vec2(x, y) * e * 0.75, l).rgb - 0.55, 0.0); w += k; } return s / w; }
  void main(){ vec3 c = textureLod(t, u, 0.0).rgb;
    // Bright things light the air round them.
    c += (wide(3.0) * 0.28 + wide(4.0) * 0.26 + wide(5.0) * 0.24 + wide(6.0) * 0.2) * 0.85;
    c *= 1.0 - 0.38 * pow(length((u - vec2(0.55, 0.5)) * vec2(1.05, 1.0)) * 1.2, 2.6);
    c *= 1.06; c = (c * (2.51 * c + 0.03)) / (c * (2.43 * c + 0.59) + 0.14);
    c = mix(c * 12.92, 1.055 * pow(max(c, 0.0), vec3(1.0 / 2.4)) - 0.055, step(0.0031308, c));
    gl_FragColor = vec4(c + (fract(sin(dot(gl_FragCoord.xy, vec2(12.9898, 78.233))) * 43758.5453) - 0.5) / 120.0, 1.0); }`);

/** Evenly scattered numbers in 0..1. */
const halton = (i: number, b: number) => { let f = 1, r = 0; for (i++; i > 0; i = Math.floor(i / b)) r += (f /= b) * (i % b); return r; };

export function shoot(s: Shot, samples = Number(new URLSearchParams(location.search).get("n") ?? 64)) {
  const scene = new THREE.Scene(), cam = new THREE.PerspectiveCamera(s.fov ?? 24, W / H, 1, 80);
  const eye = new THREE.Vector3(...(s.eye ?? [0, 3.7, 17.5])), look = new THREE.Vector3(...(s.look ?? [0, 2.05, 0]));
  const l = light[s.tone];
  scene.environment = room(s.tone);
  scene.environmentIntensity = 1;
  // The floor takes shadows; a mirror lies on it, fainter the more you look down.
  const floor = new THREE.Mesh(new THREE.PlaneGeometry(90, 60).rotateX(-Math.PI / 2), new THREE.MeshStandardMaterial({ color: new THREE.Color(l.back).lerp(new THREE.Color("#04060f"), 0.975), roughness: 0.92, envMapIntensity: 0.05 }));
  floor.receiveShadow = true;
  floor.material.onBeforeCompile = (k) => {
    k.vertexShader = k.vertexShader.replace("void main() {", "varying float vFar;\nvoid main() {\nvFar = position.z;");
    k.fragmentShader = k.fragmentShader.replace("void main() {", "varying float vFar;\nvoid main() {").replace("#include <opaque_fragment>", "outgoingLight *= smoothstep(-12.5, -3.0, vFar);\n#include <opaque_fragment>");
  };
  const mirror = new Reflector(new THREE.PlaneGeometry(90, 60), {
    textureWidth: W, textureHeight: H, multisample: 0, clipBias: 0.001,
    shader: {
      name: "floor", uniforms: { color: { value: null }, tDiffuse: { value: null }, textureMatrix: { value: null } },
      vertexShader: "uniform mat4 textureMatrix; varying vec4 vU; varying vec3 vP; void main(){ vU = textureMatrix * vec4(position, 1.0); vec4 w = modelMatrix * vec4(position, 1.0); vP = w.xyz; gl_Position = projectionMatrix * viewMatrix * w; }",
      fragmentShader: "uniform sampler2D tDiffuse; varying vec4 vU; varying vec3 vP; void main(){ float f = pow(1.0 - abs(normalize(cameraPosition - vP).y), 3.0); gl_FragColor = vec4(min(texture2DProj(tDiffuse, vU).rgb, vec3(6.0)) * mix(0.12 + 0.8 * f, 1.0, 0.4 * smoothstep(-5.0, -12.9, vP.z)), 1.0); }",
    },
  });
  Object.assign(mirror.material, { transparent: true, blending: THREE.AdditiveBlending, depthWrite: false });
  mirror.position.y = 0.002;
  // The wall: dark, with one big soft light on it, low behind the subject.
  const wall = new THREE.Mesh(
    new THREE.PlaneGeometry(120, 60),
    new THREE.ShaderMaterial({
      uniforms: { a: { value: new THREE.Color(l.back) }, b: { value: new THREE.Color(l.air) } },
      vertexShader: "varying vec3 vP; void main(){ vec4 w = modelMatrix * vec4(position, 1.0); vP = w.xyz; gl_Position = projectionMatrix * viewMatrix * w; }",
      fragmentShader: "varying vec3 vP; uniform vec3 a, b; void main(){ float d = length((vP.xy - vec2(3.2, 1.6)) * vec2(0.72, 1.0)); gl_FragColor = vec4((b * 0.3 + a * (0.17 * exp(-d * d * 0.045) + 0.028 * exp(-d * 0.16)) + vec3(1.0, 0.92, 0.95) * 0.035 * exp(-d * d * 0.13)) * (0.35 + 0.65 * smoothstep(0.0, 3.5, vP.y)), 1.0); }",
    }),
  );
  wall.position.z = -13;
  scene.add(floor, mirror, wall, ...s.things);
  const lamp = (power: number, color: string, size: number) => {
    const l = new THREE.DirectionalLight(color, power);
    l.castShadow = true;
    l.shadow.mapSize.set(size, size);
    Object.assign(l.shadow.camera, { left: -11, right: 11, top: 11, bottom: -11, near: 1, far: 60 });
    l.shadow.normalBias = 0.03;
    l.shadow.radius = 1.5;
    scene.add(l, l.target);
    return l;
  };
  const key = lamp(1.7, "#fff1e4", 2048), dome = lamp(0.45, "#c9d4ff", 1024), rim = lamp(3.4, l.edge, 1024);
  const one = new THREE.WebGLRenderTarget(W, H, { type: THREE.HalfFloatType }), sum = new THREE.WebGLRenderTarget(W, H, { type: THREE.FloatType, depthBuffer: false });
  gl.setRenderTarget(sum);
  gl.setClearColor(0, 0);
  gl.clear();
  const right = new THREE.Vector3(), up = new THREE.Vector3(), far = eye.distanceTo(look);
  for (let i = 0; i < samples; i++) {
    const a = halton(i, 2), b = halton(i, 3), c = halton(i, 5), d = halton(i, 7);
    key.position.set(-9 + a * 6, 13 + b * 3, 7 + b * 5);
    const r = Math.sqrt(c), t = d * Math.PI * 2;
    dome.position.set(Math.cos(t) * r * 20, Math.sqrt(1 - c) * 20 + 1.5, Math.sin(t) * r * 20 + 2);
    rim.position.set(9 + b * 4, 7 + c * 3, -10 + a * 3);
    // Never quite flat, so what stands in it softens with height.
    mirror.rotation.set(-Math.PI / 2 + (halton(i, 17) - 0.5) * 0.045, (halton(i, 19) - 0.5) * 0.03, 0);
    cam.position.copy(eye);
    cam.lookAt(look);
    cam.updateMatrixWorld();
    // A small lens: only what stands at the middle is quite sharp.
    const e = cam.projectionMatrix, lens = 0.09, lx = (halton(i, 11) - 0.5) * lens, ly = (halton(i, 13) - 0.5) * lens;
    right.setFromMatrixColumn(cam.matrixWorld, 0);
    up.setFromMatrixColumn(cam.matrixWorld, 1);
    cam.position.addScaledVector(right, lx).addScaledVector(up, ly);
    cam.setViewOffset(W, H, a - 0.5, b - 0.5, W, H);
    cam.updateProjectionMatrix();
    e.elements[8] -= (lx / far) * e.elements[0];
    e.elements[9] -= (ly / far) * e.elements[5];
    cam.projectionMatrixInverse.copy(e).invert();
    gl.setRenderTarget(one);
    gl.setClearColor(0, 1);
    gl.clear();
    gl.render(scene, cam);
    add.uniforms.t.value = one.texture;
    quad.material = add;
    gl.autoClear = false;
    gl.setRenderTarget(sum);
    gl.render(stage, flat);
    gl.autoClear = true;
  }
  const whole = new THREE.WebGLRenderTarget(W, H, { type: THREE.HalfFloatType, depthBuffer: false, generateMipmaps: true, minFilter: THREE.LinearMipmapLinearFilter });
  keep.uniforms.t.value = sum.texture;
  keep.uniforms.n.value = samples;
  quad.material = keep;
  gl.setRenderTarget(whole);
  gl.render(stage, flat);
  show.uniforms.t.value = whole.texture;
  quad.material = show;
  gl.setRenderTarget(null);
  gl.render(stage, flat);
  one.dispose();
  sum.dispose();
  whole.dispose();
  mirror.dispose();
  scene.traverse((o) => { if (o instanceof THREE.Mesh) { o.geometry.dispose(); (o.material as THREE.Material).dispose(); } });
  key.dispose();
  dome.dispose();
  rim.dispose();
  return gl.domElement;
}
