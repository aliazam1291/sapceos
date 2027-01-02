/* The photo studio the covers are shot in: a coloured sweep, a big soft light
 * and the sky, sampled many times over so shadows and edges come out soft. */
import * as THREE from "three";
import { RoundedBoxGeometry } from "three/examples/jsm/geometries/RoundedBoxGeometry.js";
import { TextGeometry } from "three/examples/jsm/geometries/TextGeometry.js";
import { Font } from "three/examples/jsm/loaders/FontLoader.js";
import { RoomEnvironment } from "three/examples/jsm/environments/RoomEnvironment.js";
import geist from "./geist.json";

export const W = 1200, H = 796;
export const C = { blue: "#2f4dff", sky: "#8ea2ff", navy: "#131c4a", ink: "#0a1030", white: "#f4f5ff", orange: "#ff6a2b", peach: "#ffb08a", grey: "#b9c2e4" };
export type Tone = "blue" | "white" | "navy" | "orange";
const ground: Record<Tone, string> = { blue: "#2443f5", white: "#dfe3f6", navy: "#0b1a78", orange: "#ff5410" };

const gl = new THREE.WebGLRenderer({ antialias: false, preserveDrawingBuffer: true });
gl.setSize(W, H);
gl.shadowMap.enabled = true;
gl.shadowMap.type = THREE.PCFShadowMap;
gl.domElement.id = "shot";
const room = new THREE.PMREMGenerator(gl).fromScene(new RoomEnvironment(), 0.04).texture;
const font = new Font(geist as never);

type Look = { rough?: number; metal?: number; coat?: number; glass?: boolean; glow?: number };
export const mat = (color: string, o: Look = {}) =>
  new THREE.MeshPhysicalMaterial({
    color, roughness: o.rough ?? 0.42, metalness: o.metal ?? 0, clearcoat: o.coat ?? 0.35, clearcoatRoughness: 0.25, envMapIntensity: 0.55,
    ...(o.glow ? { emissive: color, emissiveIntensity: o.glow } : {}),
    ...(o.glass ? { transparent: true, opacity: 0.26, roughness: 0.04, clearcoat: 1, clearcoatRoughness: 0, envMapIntensity: 1.6, depthWrite: false } : {}),
  });
type At = { at?: [number, number, number]; turn?: [number, number, number] };
const place = <T extends THREE.Object3D>(m: T, o: At = {}) => {
  if (o.at) m.position.set(...o.at);
  if (o.turn) m.rotation.set(...o.turn);
  return m;
};
const mesh = (g: THREE.BufferGeometry, color: string, o: At & Look = {}) => {
  const m = place(new THREE.Mesh(g, mat(color, o)), o);
  m.castShadow = !o.glass;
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
  const face = new THREE.Mesh(new THREE.PlaneGeometry(w, h), new THREE.MeshBasicMaterial({ map: t, toneMapped: false }));
  face.position.z = 0.101;
  return set(o, box(w + 0.16, h + 0.16, 0.2, "#0b0f22", { at: [0, 0, 0], r: 0.09, rough: 0.25 }), face);
};

export type Shot = { tone: Tone; things: THREE.Object3D[]; eye?: [number, number, number]; look?: [number, number, number]; fov?: number };

const quad = new THREE.Mesh(new THREE.PlaneGeometry(2, 2)), flat = new THREE.OrthographicCamera(-1, 1, 1, -1, 0, 1), stage = new THREE.Scene().add(quad);
const pass = (fragmentShader: string, more: THREE.ShaderMaterialParameters = {}) => new THREE.ShaderMaterial({ uniforms: { t: { value: null }, n: { value: 1 } }, vertexShader: "varying vec2 u; void main(){ u = uv; gl_Position = vec4(position.xy, 0.0, 1.0); }", fragmentShader, depthTest: false, depthWrite: false, ...more });
const add = pass("varying vec2 u; uniform sampler2D t; void main(){ gl_FragColor = vec4(min(texture2D(t, u).rgb, vec3(12.0)), 1.0); }", { blending: THREE.CustomBlending, blendSrc: THREE.OneFactor, blendDst: THREE.OneFactor, transparent: true });
const show = pass(`varying vec2 u; uniform sampler2D t; uniform float n;
  void main(){ vec3 c = texture2D(t, u).rgb / n; c *= 1.0 - 0.22 * pow(length(u - vec2(0.5, 0.52)) * 1.25, 3.0);
    // A soft shoulder, so colours stay the colours they were given.
    c = mix(c, 1.0 - exp(-c * 1.35), smoothstep(0.55, 1.4, max(c.r, max(c.g, c.b))));
    c = mix(c * 12.92, 1.055 * pow(max(c, 0.0), vec3(1.0 / 2.4)) - 0.055, step(0.0031308, c));
    gl_FragColor = vec4(c + (fract(sin(dot(gl_FragCoord.xy, vec2(12.9898, 78.233))) * 43758.5453) - 0.5) / 190.0, 1.0); }`);

/** Evenly scattered numbers in 0..1. */
const halton = (i: number, b: number) => { let f = 1, r = 0; for (i++; i > 0; i = Math.floor(i / b)) r += (f /= b) * (i % b); return r; };

export function shoot(s: Shot, samples = 90) {
  const scene = new THREE.Scene(), cam = new THREE.PerspectiveCamera(s.fov ?? 24, W / H, 1, 80);
  const eye = new THREE.Vector3(...(s.eye ?? [0, 5.4, 17])), look = new THREE.Vector3(...(s.look ?? [0, 2.05, 0]));
  scene.environment = room;
  scene.environmentIntensity = 0.32;
  // Floor and wall in one sheet, as a photographer hangs paper.
  const p: [number, number][] = [[14, 0], [-5, 0]];
  for (let i = 1; i <= 14; i++) { const a = (i / 14) * (Math.PI / 2); p.push([-5 - Math.sin(a) * 6, 6 - Math.cos(a) * 6]); }
  p.push([-11, 30]);
  const sheet = new THREE.BufferGeometry(), v: number[] = [], ix: number[] = [];
  p.forEach(([z, y], i) => { v.push(-40, y, z, 40, y, z); if (i) { const k = i * 2; ix.push(k - 2, k - 1, k, k - 1, k + 1, k); } });
  sheet.setAttribute("position", new THREE.Float32BufferAttribute(v, 3));
  sheet.setIndex(ix);
  sheet.computeVertexNormals();
  const paper = new THREE.Mesh(sheet, new THREE.MeshStandardMaterial({ color: ground[s.tone], roughness: 0.92, envMapIntensity: 0.5, side: THREE.DoubleSide }));
  paper.receiveShadow = true;
  scene.add(paper, ...s.things);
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
  const key = lamp(2.5, "#fff3e6", 2048), dome = lamp(1.25, "#dfe6ff", 1024);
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
    cam.position.copy(eye);
    cam.lookAt(look);
    cam.updateMatrixWorld();
    // A small lens: only what stands at the middle is quite sharp.
    const e = cam.projectionMatrix, lens = 0.05, lx = (halton(i, 11) - 0.5) * lens, ly = (halton(i, 13) - 0.5) * lens;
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
  show.uniforms.t.value = sum.texture;
  show.uniforms.n.value = samples;
  quad.material = show;
  gl.setRenderTarget(null);
  gl.render(stage, flat);
  one.dispose();
  sum.dispose();
  scene.traverse((o) => { if (o instanceof THREE.Mesh) { o.geometry.dispose(); (o.material as THREE.Material).dispose(); } });
  key.dispose();
  dome.dispose();
  return gl.domElement;
}
