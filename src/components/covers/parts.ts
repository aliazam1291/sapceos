/* What the covers are made of: the materials, the shapes and the room they
 * stand in. Shared by the still pictures (tools/covers3d) and the live ones
 * (live.ts), so both are the same objects. */
import * as THREE from "three";
import { RoundedBoxGeometry } from "three/examples/jsm/geometries/RoundedBoxGeometry.js";
import { TextGeometry } from "three/examples/jsm/geometries/TextGeometry.js";
import { Reflector } from "three/examples/jsm/objects/Reflector.js";
import { Font } from "three/examples/jsm/loaders/FontLoader.js";
import geist from "./geist.json";

/** Live covers use fewer facets and no see-through glass, which needs the scene drawn twice. */
let lively = false;
export const forLive = () => void (lively = true);
const few = (n: number, live: number) => (lively ? live : n);

export const C = { blue: "#2f4dff", sky: "#8ea2ff", navy: "#131c4a", ink: "#0a1030", white: "#f4f5ff", orange: "#ff6a2b", peach: "#ffb08a", grey: "#b9c2e4" };
export type Tone = "blue" | "white" | "navy" | "orange";
/** The light behind, the light round the edges, and the room's own colour. */
export const light: Record<Tone, { back: string; edge: string; air: string }> = {
  blue: { back: "#2a50ff", edge: "#7fa0ff", air: "#050a24" },
  white: { back: "#8fa8ff", edge: "#ffffff", air: "#0a1028" },
  navy: { back: "#5a35ff", edge: "#a48cff", air: "#080620" },
  orange: { back: "#ff5a1c", edge: "#ffa060", air: "#170813" },
};

/** What shiny things see: a dark room with long strips of light. */
export const room = (gl: THREE.WebGLRenderer, tone: Tone, size = 256) => {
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
  const out = pm.fromScene(scene, 0.015, 0.1, 100, { size });
  pm.dispose();
  return out;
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
const made = (color: string, o: Look) =>
  new THREE.MeshPhysicalMaterial({
    color, roughness: 0.3, clearcoat: 0.5,
    ...kinds[color],
    ...(o.rough === undefined || kinds[color]?.transmission ? {} : { roughness: o.rough }),
    ...(o.metal ? { metalness: 1, roughness: 0.22 } : {}),
    ...(o.glow ? { color: "#000000", emissive: new THREE.Color(color), emissiveIntensity: o.glow * 3.2, transmission: 0, metalness: 0 } : {}),
    ...(o.glass ? { color: "#eef2ff", metalness: 0, roughness: 0.02, transmission: 1, thickness: 0.35, ior: 1.3, clearcoat: 1, clearcoatRoughness: 0, attenuationDistance: 9, attenuationColor: new THREE.Color("#a9bcff"), emissiveIntensity: 0 } : {}),
  });
/** Glass, without looking through it: bright at the edges, deep in the middle. */
const glassy = (m: THREE.MeshPhysicalMaterial, clear?: boolean) => {
  if (!m.transmission) return m;
  m.transmission = 0;
  m.dispersion = 0;
  m.metalness = 0.55;
  m.roughness = 0.16;
  m.color.set("#a9b8ff");
  if (clear) Object.assign(m, { transparent: true, opacity: 0.3, depthWrite: false, metalness: 0, side: THREE.DoubleSide });
  return m;
};
/** Live, pieces of one colour share one material. */
const kept = new Map<string, THREE.MeshPhysicalMaterial>();
export const mat = (color: string, o: Look = {}) => {
  if (!lively) return made(color, o);
  const key = [color, o.rough, o.metal, o.glass, o.glow].join();
  if (!kept.has(key)) kept.set(key, glassy(made(color, o), o.glass));
  return kept.get(key)!;
};
type At = { at?: [number, number, number]; turn?: [number, number, number] };
const place = <T extends THREE.Object3D>(m: T, o: At = {}) => {
  if (o.at) m.position.set(...o.at);
  if (o.turn) m.rotation.set(...o.turn);
  return m;
};
export const mesh = (g: THREE.BufferGeometry, color: string, o: At & Look = {}) => {
  const m = place(new THREE.Mesh(g, mat(color, o)), o);
  m.castShadow = !o.glass && !o.glow;
  m.receiveShadow = true;
  return m;
};
/** Stands on the floor unless told otherwise. */
export const box = (w: number, h: number, d: number, color: string, o: At & Look & { r?: number } = {}) => mesh(new RoundedBoxGeometry(w, h, d, few(6, 3), Math.min(o.r ?? 0.14, w / 2.01, h / 2.01, d / 2.01)), color, { at: [0, h / 2, 0], ...o });
export const ball = (r: number, color: string, o: At & Look = {}) => mesh(new THREE.SphereGeometry(r, few(64, 32), few(48, 22)), color, { at: [0, r, 0], ...o });
export const can = (r: number, h: number, color: string, o: At & Look & { bevel?: number } = {}) => {
  const b = Math.min(o.bevel ?? 0.07, h / 2.01), p: THREE.Vector2[] = [new THREE.Vector2(0, -h / 2)];
  for (const [cy, from] of [[-h / 2 + b, -Math.PI / 2], [h / 2 - b, 0]]) for (let i = 0, n = few(8, 3); i <= n; i++) p.push(new THREE.Vector2(r - b + Math.cos(from + (i / n) * (Math.PI / 2)) * b, cy + Math.sin(from + (i / n) * (Math.PI / 2)) * b));
  p.push(new THREE.Vector2(0, h / 2));
  return mesh(new THREE.LatheGeometry(p, few(72, 28)), color, { at: [0, h / 2, 0], ...o });
};
export const ring = (r: number, t: number, color: string, o: At & Look = {}) => mesh(new THREE.TorusGeometry(r, t, few(32, 18), few(96, 64)), color, o);
export const tube = (pts: [number, number, number][], r: number, color: string, o: At & Look & { closed?: boolean } = {}) => mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts.map((p) => new THREE.Vector3(...p)), o.closed), pts.length * few(24, pts.length > 60 ? 4 : 14), r, few(20, 10), o.closed), color, o);
/** Letters that stand on the floor; `at` is the left foot, or their middle with `mid`. */
export const word = (s: string, size: number, color: string, o: At & Look & { deep?: number; mid?: boolean } = {}) => {
  const g = new TextGeometry(s, { font, size, depth: o.deep ?? size * 0.28, curveSegments: few(14, 7), bevelEnabled: true, bevelThickness: size * 0.03, bevelSize: size * 0.018, bevelSegments: few(5, 2) } as never);
  g.computeBoundingBox();
  g.translate(-g.boundingBox!.min.x, -g.boundingBox!.min.y, 0);
  if (o.mid) g.center();
  return mesh(g, color, o);
};
/** Turned on a wheel: radius, height pairs from the foot up. */
export const turned = (p: [number, number][], color: string, o: At & Look = {}) => mesh(new THREE.LatheGeometry(new THREE.SplineCurve(p.map((q) => new THREE.Vector2(...q))).getPoints(few(80, 32)), few(80, 40)), color, o);
export const cut = (shape: THREE.Shape, depth: number, color: string, o: At & Look & { bevel?: number } = {}) => {
  const b = o.bevel ?? 0.06;
  return mesh(new THREE.ExtrudeGeometry(shape, { depth, bevelEnabled: true, bevelSize: b, bevelThickness: b, bevelSegments: few(6, 3), curveSegments: few(32, 14) }), color, o);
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


/** The floor, the mirror lying on it and the lit wall behind. */
export function ground(tone: Tone, w: number, h: number) {
  // The still is softened by taking it many times over; live, by looking in a few places at once.
  const seen = lively
    ? "vec2 q = vU.xy / vU.w; vec3 m = vec3(0.0); for (int i = 0; i < 9; i++) { float a = float(i) * 2.4, r = sqrt(float(i) + 0.5) * 0.0026; m += min(texture2D(tDiffuse, q + vec2(cos(a), sin(a) * 1.8) * r).rgb, vec3(6.0)); } m /= 9.0;"
    : "vec3 m = texture2DProj(tDiffuse, vU).rgb;";
  // The floor takes shadows; a mirror lies on it, fainter the more you look down.
  const l = light[tone];
  const floor = new THREE.Mesh(new THREE.PlaneGeometry(90, 60).rotateX(-Math.PI / 2), new THREE.MeshStandardMaterial({ color: new THREE.Color(l.back).lerp(new THREE.Color("#04060f"), 0.975), roughness: 0.92, envMapIntensity: 0.05 }));
  floor.receiveShadow = true;
  floor.material.onBeforeCompile = (k) => {
    k.vertexShader = k.vertexShader.replace("void main() {", "varying float vFar;\nvoid main() {\nvFar = position.z;");
    k.fragmentShader = k.fragmentShader.replace("void main() {", "varying float vFar;\nvoid main() {").replace("#include <opaque_fragment>", "outgoingLight *= smoothstep(-12.5, -3.0, vFar);\n#include <opaque_fragment>");
  };
  const mirror = new Reflector(new THREE.PlaneGeometry(90, 60), {
    textureWidth: w, textureHeight: h, multisample: 0, clipBias: 0.001,
    shader: {
      name: "floor", uniforms: { color: { value: null }, tDiffuse: { value: null }, textureMatrix: { value: null } },
      vertexShader: "uniform mat4 textureMatrix; varying vec4 vU; varying vec3 vP; void main(){ vU = textureMatrix * vec4(position, 1.0); vec4 w = modelMatrix * vec4(position, 1.0); vP = w.xyz; gl_Position = projectionMatrix * viewMatrix * w; }",
      fragmentShader: `uniform sampler2D tDiffuse; varying vec4 vU; varying vec3 vP; void main(){ float f = pow(1.0 - abs(normalize(cameraPosition - vP).y), 3.0); ${seen} gl_FragColor = vec4(min(m, vec3(6.0)) * mix(0.12 + 0.8 * f, 1.0, 0.4 * smoothstep(-5.0, -12.9, vP.z)), 1.0); }`,
    },
  });
  Object.assign(mirror.material, { transparent: true, blending: THREE.AdditiveBlending, depthWrite: false });
  mirror.position.y = 0.002;
  mirror.rotation.x = -Math.PI / 2;
  // The camera in the mirror sees left and right swapped, so a picture set off to one side must be set off to the other in it.
  const look = mirror.onBeforeRender;
  mirror.onBeforeRender = (...a) => {
    const e = a[2].projectionMatrix.elements;
    e[8] *= -1;
    look.apply(mirror, a);
    e[8] *= -1;
  };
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
  return { floor, mirror, wall };
}
