"use client";

import { Canvas, useFrame, useThree } from "@react-three/fiber";
import { useCallback, useEffect, useMemo, useRef, useState, type RefObject } from "react";
import * as THREE from "three";
import type { Problem } from "@/content/problems";
import { quietGL } from "@/lib/gl";
import { decidePerfLevel } from "@/lib/perf";
import { FIGURE_HEIGHT, LAMPS, sculpt, thingMaterial } from "./figure";
import { useFigure } from "./FigureScene";
import { Pace, Warm } from "./parts";

/*
 * The four projects as signs over one road. Messy, the road is in pieces and
 * the signs hang crooked; sorted, every piece goes back to its place, nearest
 * the car first, and the car can drive. The road repeats every LOOP metres, so
 * the next sign is always ahead.
 */
const LOOP = 104;
const SIGNS = [25, 51, 77, 103];
// The sign behind has to be behind the camera too when the car stops.
const STOP = 12.5;
const MAN = 0.6;

export type Drive = { stop: number; hold: boolean };
type Props = { problems: Problem[]; drive: RefObject<Drive>; messy: boolean; onStop: (i: number) => void; onOpen: (i: number) => void };

const roadX = (d: number) => 2.6 * Math.sin((d / LOOP) * Math.PI * 2);
const heading = (d: number) => Math.atan(((2.6 * Math.PI * 2) / LOOP) * Math.cos((d / LOOP) * Math.PI * 2));
const mod = (a: number, n: number) => ((a % n) + n) % n;

// What every surface shares: night haze, headlights, street lamps, a film
// curve, and the picture of the scene upside down that wet ground reflects.
const air = `
  const vec3 HAZE = vec3(0.016, 0.035, 0.2);
  uniform vec3 uCar, uAim; uniform float uBeam, uPass, uCalm; uniform sampler2D uMirror; uniform mat4 uMirrorVP;
  float h21(vec2 p){ p = fract(p * vec2(123.34, 456.21)); p += dot(p, p + 45.32); return fract(p.x * p.y); }
  float noise(vec2 p){ vec2 i = floor(p), f = fract(p); f = f*f*(3.0-2.0*f); return mix(mix(h21(i), h21(i+vec2(1,0)), f.x), mix(h21(i+vec2(0,1)), h21(i+vec2(1,1)), f.x), f.y); }
  ${LAMPS}
  vec3 lamps(vec3 w, vec3 base){
    vec3 d = w - uCar; float f = dot(d, uAim), s = length(d.xz - uAim.xz * f);
    float beam = smoothstep(1.5, 4.0, f) * exp(-f * 0.085) * smoothstep(1.3 + f * 0.24, f * 0.06, s) * smoothstep(3.0, 0.0, d.y);
    float tail = smoothstep(-5.5, -2.0, f) * step(f, -1.6) * smoothstep(2.0, 0.2, s) * smoothstep(1.0, 0.0, d.y);
    return (base * 7.0 + 0.02) * (beam * uBeam * vec3(0.85, 0.92, 1.0) * 2.6 + pools(w) * uCalm * vec3(0.62, 0.76, 1.0) * 1.5) + vec3(0.2, 0.008, 0.006) * tail;
  }
  vec3 haze(vec3 c, vec3 w){ float d = length(w - cameraPosition); return mix(c, HAZE, 1.0 - exp(-pow(d * 0.0135, 1.7))); }
  vec3 film(vec3 c){ return clamp((c * (2.51 * c + 0.03)) / (c * (2.43 * c + 0.59) + 0.14), 0.0, 1.0); }
  // Rough ground smears what it reflects, mostly downwards.
  vec3 wet(vec3 w, vec2 bump, float rough){
    vec4 q = uMirrorVP * vec4(w.x, 0.0, w.z, 1.0);
    vec2 uv = q.xy / q.w * 0.5 + 0.5 + bump;
    vec3 c = vec3(0.0); float t = 0.0;
    for (int i = -3; i <= 3; i++) {
      float k = float(i), a = exp(-k * k * 0.16);
      vec3 m = texture2D(uMirror, uv + vec2(k * 0.0012 * (mod(k, 2.0) - 0.5), k * 0.011) * rough).rgb;
      c += m * m * a; t += a;
    }
    return c / t * 1.35;
  }`;

// Everything built from boxes: each carries the point it turns about and a
// seed that says how it goes astray.
const boxVert = `
  attribute vec3 aMid, aSeed; attribute vec4 aTint; attribute float aLoose;
  uniform float uMess, uTime; uniform vec3 uCar;
  varying vec3 vW, vL; varying vec4 vTint;
  void main(){
    vL = position;
    vec3 p = position - aMid, mid = (modelMatrix * vec4(aMid, 1.0)).xyz;
    float far = clamp(distance(mid, uCar) / 45.0, 0.0, 1.0);
    float m = clamp(uMess * 1.6 - 0.6 * (1.0 - far), 0.0, 1.0); m = m * m * (3.0 - 2.0 * m) * aLoose;
    vec3 k = normalize(aSeed - 0.5 + vec3(0.001)); float a = m * (aSeed.x - 0.5) * 1.1;
    p = p * cos(a) + cross(k, p) * sin(a) + k * dot(k, p) * (1.0 - cos(a));
    vec3 away = vec3((aSeed.y - 0.5) * 2.6, (aSeed.z - 0.72) * 1.3 + 0.07 * sin(uTime * 1.3 + aSeed.x * 40.0), (aSeed.x - 0.5) * 1.2);
    vec4 w = vec4(mid + p + away * m, 1.0);
    vW = w.xyz; vTint = aTint; gl_Position = projectionMatrix * viewMatrix * w;
  }`;
const boxFrag = `
  varying vec3 vW, vL; varying vec4 vTint; ${air}
  void main(){
    // Nothing under the road belongs in its reflection.
    if (uPass > 0.5 && vW.y < 0.03) discard;
    vec3 n = normalize(cross(dFdx(vW), dFdy(vW)));
    vec3 v = normalize(cameraPosition - vW), c;
    float away = length(cameraPosition - vW);
    if (vTint.a < -1.5) {
      // Wet tarmac: fine stone, patched and worn, with standing water.
      float stone = h21(floor(vL.xz * 46.0)), worn = noise(vL.xz * vec2(1.6, 0.35)), pool = smoothstep(0.5, 0.78, noise(vL.xz * vec2(0.42, 0.23) + 7.0));
      vec3 base = vTint.rgb * (0.5 + 0.5 * worn + (stone - 0.5) * 0.7 * smoothstep(26.0, 6.0, away)) * (1.0 - 0.45 * pool);
      c = base * (0.4 + 0.6 * max(n.y, 0.0)) + lamps(vW, base);
      float flat_ = smoothstep(0.55, 0.98, n.y), f = pow(1.0 - max(dot(n, v), 0.0), 4.0);
      vec2 bump = (vec2(noise(vL.xz * 5.0), noise(vL.zx * 5.0 + 9.0)) - 0.5) * mix(0.012, 0.002, pool) + n.xz * 0.12;
      c += wet(vW, bump, mix(1.7, 0.35, pool)) * mix(0.16 + 0.5 * f, 0.42 + 0.5 * f, pool) * flat_;
    } else if (vTint.a < -0.5) {
      // A building: storeys of windows, shops along the street.
      float side = abs(n.x) > 0.5 ? vL.z : vL.x;
      vec2 size = vec2(0.62 + vTint.r * 0.5, 0.8), at = vec2(side, vL.y) / size + vTint.gb * 9.0 * vec2(1.0, 0.0);
      vec2 cell = floor(at), q = fract(at), fw = fwidth(at);
      float shop = step(vL.y, 0.8), h = h21(cell + floor(vTint.gb * 50.0)), floorOn = h21(vec2(cell.y, floor(vTint.b * 50.0)));
      vec2 m = vec2(mix(0.16, 0.05, shop), mix(0.24, 0.12, shop));
      vec2 w = smoothstep(m - fw, m + fw, q) * smoothstep(m - fw, m + fw, 1.0 - q);
      float pane = mix(w.x * w.y, 0.45, smoothstep(0.35, 1.0, max(fw.x, fw.y)));
      float on = mix(step(0.8 - 0.25 * step(0.8, floorOn), h), step(0.25, h), shop);
      vec3 glow = mix(vec3(0.14, 0.25, 0.9), vec3(1.0, 0.62, 0.3), step(0.62, h21(cell + 3.7))) * (0.35 + 0.9 * h21(cell + 1.3)) * (1.0 + shop * 0.7);
      // Curtains and desks: the light inside is never even.
      glow *= 0.65 + 0.5 * q.y + 0.25 * step(0.5, h21(cell + 8.0)) * step(q.x, 0.5);
      vec3 wall = vec3(0.008, 0.012, 0.036) * (0.7 + 0.5 * max(n.x, n.z) + 0.25 * noise(vL.xy * 3.0 + vL.z));
      c = mix(wall + lamps(vW, wall), on > 0.5 ? glow : vec3(0.006, 0.011, 0.045) * (1.0 + q.y), pane);
      if (n.y > 0.5) c = vec3(0.006, 0.01, 0.03);
      c += vec3(0.02, 0.05, 0.32) * pow(1.0 - max(dot(n, v), 0.0), 3.0) * 0.5;
      // Street light climbs the lowest storeys.
      c += vec3(0.03, 0.06, 0.26) * exp(-vL.y * 0.55) * 0.5;
    } else {
      c = vTint.rgb * (0.35 + 0.65 * max(dot(n, normalize(vec3(0.3, 0.9, 0.4))), 0.0) + 0.25 * max(n.x, 0.0));
      c += vec3(0.05, 0.1, 0.6) * pow(1.0 - max(dot(n, v), 0.0), 3.0) * 0.4;
      c += lamps(vW, vTint.rgb) * (0.12 + 0.88 * max(n.y, 0.0));
      c = mix(c, vTint.rgb * 2.4, vTint.a);
    }
    gl_FragColor = vec4(film(haze(c, vW)), 1.0);
    #include <colorspace_fragment>
  }`;
const plainVert = `varying vec3 vW; varying vec2 vUv; void main(){ vUv = uv; vec4 w = modelMatrix * vec4(position, 1.0); vW = w.xyz; gl_Position = projectionMatrix * viewMatrix * w; }`;
const landFrag = `
  varying vec3 vW; varying vec2 vUv; uniform float uTime; ${air}
  void main(){
    vec3 d = normalize(vW - cameraPosition), c;
    if (vW.y > 0.5 || uPass > 0.5) {
      float h = max(d.y, 0.0);
      c = mix(HAZE, vec3(0.0016, 0.0026, 0.009), 1.0 - exp(-h * 6.0));
      // Low cloud, lit from below by the city.
      vec2 q = d.xz / (h + 0.18);
      float cloud = smoothstep(0.42, 0.95, noise(q * 1.3 + uTime * 0.01) * 0.65 + noise(q * 3.7 - uTime * 0.008) * 0.35);
      c += vec3(0.012, 0.028, 0.15) * cloud * exp(-h * 3.2);
      vec2 st = vec2(atan(d.x, d.z) * 60.0, d.y * 70.0);
      c += h21(floor(st) + 2.0) * step(0.985, h21(floor(st))) * smoothstep(0.22, 0.0, length(fract(st) - 0.5)) * smoothstep(0.1, 0.5, d.y) * (1.0 - cloud);
    } else {
      // Paved and wet, and repeating with the road so nothing jumps.
      float away = length(vW - cameraPosition), pool = smoothstep(0.42, 0.75, noise(vW.xz * vec2(0.3, 0.25)));
      vec2 tile = vW.xz / vec2(1.3, 1.3), q = abs(fract(tile) - 0.5), fw = fwidth(tile);
      float joint = max(smoothstep(0.47 - fw.x, 0.5, q.x), smoothstep(0.47 - fw.y, 0.5, q.y)) * smoothstep(24.0, 6.0, away);
      vec3 base = vec3(0.007, 0.01, 0.03) * (0.6 + 0.5 * h21(floor(tile)) + 0.3 * noise(vW.xz * 9.0)) * (1.0 - 0.6 * joint);
      float f = pow(1.0 - max(-d.y, 0.0), 4.0);
      vec2 bump = (vec2(noise(vW.xz * 3.0), noise(vW.zx * 3.0 + 9.0)) - 0.5) * mix(0.012, 0.003, pool);
      c = base + lamps(vW, base) + wet(vW, bump, mix(2.0, 0.6, pool)) * mix(0.12, 0.34, pool) * (0.4 + f) * (1.0 - 0.5 * joint);
      c = haze(c, vW);
    }
    gl_FragColor = vec4(film(c), 1.0);
    #include <colorspace_fragment>
  }`;
// Light that hangs in damp air round a lamp, a sign or a tail light.
const glowVert = `uniform float uScale; varying vec3 vW; void main(){ vec4 w = modelMatrix * vec4(position, 1.0); vW = w.xyz; gl_Position = projectionMatrix * viewMatrix * w; gl_PointSize = uScale / gl_Position.w; }`;
const glowFrag = `uniform float uCalm; void main(){ float d = length(gl_PointCoord - 0.5) * 2.0; float a = pow(max(1.0 - d, 0.0), 3.0); gl_FragColor = vec4(vec3(0.3, 0.46, 1.0) * a * 0.75 * uCalm, 1.0); }`;
const boardGlowFrag = `
  uniform float uMix; uniform vec3 uTint; varying vec2 vUv;
  void main(){ vec2 q = (abs(vUv - 0.5) * 2.0 - vec2(0.52, 0.36)) / vec2(0.48, 0.64); float d = length(max(q, 0.0)); float a = pow(max(1.0 - d, 0.0), 2.6); gl_FragColor = vec4(mix(uTint, vec3(0.1, 0.2, 1.0), uMix) * a * 0.34, 1.0); }`;
const signFrag = `
  uniform sampler2D uBad, uGood; uniform float uMix; varying vec3 vW; varying vec2 vUv; ${air}
  void main(){
    float cut = uMix * 1.26 - 0.13, at = vUv.x + (vUv.y - 0.5) * 0.16;
    vec3 c = at < cut ? texture2D(uGood, vUv).rgb : texture2D(uBad, vUv).rgb * 0.8;
    c += vec3(0.5, 0.65, 1.0) * smoothstep(0.02, 0.0, abs(at - cut)) * step(0.001, uMix) * step(uMix, 0.999);
    // Lit by tubes behind the sheet: brighter in the middle, in faint bands.
    c *= 0.86 + 0.2 * smoothstep(0.75, 0.1, length(vUv - 0.5)) + 0.025 * sin(vUv.y * 38.0);
    gl_FragColor = vec4(mix(c, haze(c, vW), 0.45), 1.0);
    #include <colorspace_fragment>
  }`;

/** One loop of road, lamps and blocks as a single mesh. */
function buildLoop() {
  const pos: number[] = [], mid: number[] = [], seed: number[] = [], tint: number[] = [], loose: number[] = [], index: number[] = [];
  let s = 7;
  const rand = () => (s = (s * 16807) % 2147483647) / 2147483647;
  const unit = new THREE.BoxGeometry(1, 1, 1);
  const up = unit.attributes.position, ui = unit.index!;
  const v = new THREE.Vector3(), y = new THREE.Vector3(0, 1, 0);
  const box = (c: number[], size: number[], yaw: number, color: number[], lit: number, at: { mid: number[]; seed: number[]; loose: number }) => {
    const base = pos.length / 3;
    for (let i = 0; i < up.count; i++) {
      v.set(up.getX(i) * size[0], up.getY(i) * size[1], up.getZ(i) * size[2]).applyAxisAngle(y, yaw);
      pos.push(v.x + c[0], v.y + c[1], v.z + c[2]);
      mid.push(...at.mid);
      seed.push(...at.seed);
      tint.push(...color, lit);
      loose.push(at.loose);
    }
    for (let i = 0; i < ui.count; i++) index.push(base + ui.getX(i));
  };
  const N = 58, step = LOOP / N;
  for (let i = 0; i < N; i++) {
    const d = (i + 0.5) * step, yaw = -heading(d), x = roadX(d);
    const at = { mid: [x, 0, -d], seed: [rand(), rand(), rand()], loose: 1 };
    const across = (o: number, h: number) => [x + o * Math.cos(yaw), h, -d - o * Math.sin(yaw)];
    const g = 0.021 + rand() * 0.006;
    box(across(0, -0.1), [7.4, 0.2, step - 0.02], yaw, [g, g * 1.1, g * 1.45], -2, at);
    for (const o of [-3.55, 3.55]) box(across(o, 0.01), [0.09, 0.05, step], yaw, [0.1, 0.22, 1], 1, at);
    if (i % 2) box(across(0, 0.005), [0.13, 0.02, step * 0.9], yaw, [0.75, 0.8, 0.95], 0.55, at);
  }
  for (let i = 0; i < 8; i++) {
    const d = (i + 0.5) * 13, side = i % 2 ? 1 : -1, x = roadX(d) + side * 5;
    const at = { mid: [x, 0, -d], seed: [0.5 + (rand() - 0.5) * 0.9, 0.5, 0.72], loose: 1 };
    box([x, 2.9, -d], [0.1, 5.8, 0.1], 0, [0.05, 0.055, 0.08], 0, at);
    box([x - side * 0.75, 5.8, -d], [1.6, 0.08, 0.14], 0, [0.05, 0.055, 0.08], 0, at);
    box([x - side * 1.15, 5.74, -d], [0.8, 0.05, 0.2], 0, [0.55, 0.68, 1], 1, at);
  }
  for (let i = 0; i < 60; i++) {
    const side = i % 2 ? 1 : -1, d = rand() * LOOP, far = rand();
    const x = side * (15 + far * 34), h = 3 + rand() * rand() * 17 * (0.5 + far), w = 3 + rand() * 4;
    const at = { mid: [x, 0, -d], seed: [0.5 + (rand() - 0.5) * 0.16, 0.5, 0.72], loose: 1 };
    box([x, h / 2, -d], [w, h, w], 0, [rand(), rand(), rand()], -1, at);
    // Taller ones step in at the top, and some carry a mast.
    if (h > 8) box([x, h + 0.9, -d], [w * 0.62, 1.8, w * 0.62], 0, [rand(), rand(), rand()], -1, at);
    if (h > 11) {
      box([x, h + 3.2, -d], [0.09, 3, 0.09], 0, [0.04, 0.05, 0.1], 0, at);
      box([x, h + 4.75, -d], [0.16, 0.16, 0.16], 0, [1, 0.05, 0.04], 1, at);
    }
  }
  unit.dispose();
  const g = new THREE.BufferGeometry();
  const put = (name: string, a: number[], n: number) => g.setAttribute(name, new THREE.Float32BufferAttribute(a, n));
  put("position", pos, 3);
  put("aMid", mid, 3);
  put("aSeed", seed, 3);
  put("aTint", tint, 4);
  put("aLoose", loose, 1);
  g.setIndex(index);
  return g;
}

function lines(g: CanvasRenderingContext2D, text: string, wide: number) {
  const out: string[] = [];
  for (const w of text.split(" ")) {
    const last = out[out.length - 1];
    if (last && g.measureText(`${last} ${w}`).width < wide) out[out.length - 1] = `${last} ${w}`;
    else out.push(w);
  }
  return out;
}

/** The same message twice: shouted in four clashing styles, then set once. */
function art(p: Problem, i: number, good: boolean, sans: string) {
  const c = document.createElement("canvas");
  c.width = 1024;
  c.height = 540;
  const g = c.getContext("2d")!;
  if (good) {
    g.fillStyle = "#2f4dff";
    g.fillRect(0, 0, 1024, 540);
    g.fillStyle = "#fff";
    g.font = `500 44px ${sans}`;
    g.fillText(p.name.split(",")[0], 56, 92);
    g.font = `600 250px ${sans}`;
    g.letterSpacing = "-12px";
    g.fillText(p.value, 44, 340);
    g.letterSpacing = "-0.5px";
    g.font = `500 42px ${sans}`;
    lines(g, p.label.split(". ")[0], 900).forEach((l, n) => g.fillText(l, 56, 430 + n * 52));
    return c;
  }
  const bad = [
    { bg: ["#fff"], ink: "#1a25d8", font: "700 92px 'Times New Roman', serif", turn: -0.02 },
    { bg: ["#ff00b8", "#ffe600"], ink: "#e60000", font: "400 96px Impact, 'Arial Black', sans-serif", turn: 0.03, edge: "#fff" },
    { bg: ["#d9f7c4"], ink: "#111", font: "400 78px 'Comic Sans MS', 'Comic Sans', cursive", turn: -0.035 },
    { bg: ["#b51a1a"], ink: "#ffe11a", font: "900 84px 'Arial Black', Arial, sans-serif", turn: 0.02 },
  ][i % 4];
  const fill = g.createLinearGradient(0, 0, 1024, 540);
  bad.bg.forEach((b, n) => fill.addColorStop(n, b));
  g.fillStyle = fill;
  g.fillRect(0, 0, 1024, 540);
  g.translate(512, 250);
  g.rotate(bad.turn);
  g.textAlign = "center";
  g.font = bad.font;
  const rows = lines(g, `${p.problem}!!!`, 880);
  rows.forEach((l, n) => {
    const at = (n - (rows.length - 1) / 2) * 104 + 20;
    if (bad.edge) {
      g.fillStyle = bad.edge;
      g.fillText(l, 5, at + 5);
    }
    g.fillStyle = bad.ink;
    g.fillText(l, 0, at);
  });
  g.font = "400 34px 'Courier New', monospace";
  g.fillStyle = bad.ink;
  g.fillText(["v7 FINAL final (2)", "pls ask someone else", "who can see this??", "try again later maybe"][i % 4], 150, 228);
  return c;
}

function World({ problems, drive, messy, onStop, onOpen, onReady }: Props & { onReady: () => void }) {
  const gl = useThree((s) => s.gl);
  const low = decidePerfLevel() === "low";
  const man = useFigure();
  const [car, setCar] = useState<{ body: THREE.BufferGeometry; wheel: THREE.BufferGeometry } | null>(null);
  const loops = useRef<(THREE.Mesh | null)[]>([]);
  const signs = useRef<(THREE.Group | null)[]>([]);
  const boards = useRef<(THREE.Group | null)[]>([]);
  const cars = useRef<(THREE.Group | null)[]>([]);
  const wheels = useRef<(THREE.Group | null)[]>([]);
  const ali = useRef<THREE.Group>(null);
  const land = useRef<THREE.Group>(null);
  const papers = useRef<THREE.InstancedMesh>(null);
  const st = useRef({ t: 0, d: SIGNS[0] - STOP, v: 0, mess: 1, stop: 0, asked: 0, yaw: 0, x: 0, y: 0, frames: 0, shown: 0, aliAt: 0, aliShow: 1, other: 40, look: new THREE.Vector3(0, 2.4, -14), m: new THREE.Object3D() });

  const shared = useMemo(() => ({ uCar: { value: new THREE.Vector3() }, uAim: { value: new THREE.Vector3(0, 0, -1) }, uBeam: { value: 0 }, uPass: { value: 0 }, uCalm: { value: 0 }, uMirror: { value: null as THREE.Texture | null }, uMirrorVP: { value: new THREE.Matrix4() }, uMess: { value: 1 }, uTime: { value: 0 } }), []);
  const box = useMemo(() => new THREE.ShaderMaterial({ vertexShader: boxVert, fragmentShader: boxFrag, uniforms: shared }), [shared]);
  const ground = useMemo(() => new THREE.ShaderMaterial({ vertexShader: plainVert, fragmentShader: landFrag, uniforms: shared, side: THREE.DoubleSide, depthWrite: false }), [shared]);
  const signMats = useMemo(() => problems.map(() => new THREE.ShaderMaterial({ vertexShader: plainVert, fragmentShader: signFrag, uniforms: { ...shared, uBad: { value: null }, uGood: { value: null }, uMix: { value: 0 } } })), [problems, shared]);
  const paint = useMemo(() => thingMaterial(), []);
  const loop = useMemo(() => buildLoop(), []);
  const halo = useMemo(() => new THREE.ShaderMaterial({ vertexShader: glowVert, fragmentShader: glowFrag, uniforms: { uCalm: shared.uCalm, uScale: { value: 1 } }, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending }), [shared]);
  const halos = useMemo(() => {
    const g = new THREE.BufferGeometry();
    g.setAttribute("position", new THREE.Float32BufferAttribute(Array.from({ length: 8 }, (_, i) => [roadX((i + 0.5) * 13) + (i % 2 ? 1 : -1) * 3.85, 5.66, -(i + 0.5) * 13]).flat(), 3));
    return g;
  }, []);
  const boardGlow = useMemo(() => signMats.map((m, i) => new THREE.ShaderMaterial({ vertexShader: plainVert, fragmentShader: boardGlowFrag, uniforms: { uMix: m.uniforms.uMix, uTint: { value: new THREE.Color(["#8a8fa8", "#c02a50", "#6a8a5a", "#8a1414"][i % 4]) } }, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending })), [signMats]);
  // The reflection. Drawn as if to the screen, so it needs no shaders of its own.
  const mirror = useMemo(() => {
    const target = new THREE.WebGLRenderTarget(4, 4);
    target.texture.internalFormat = "RGBA8";
    target.texture.colorSpace = THREE.SRGBColorSpace;
    (target as unknown as { isXRRenderTarget: boolean }).isXRRenderTarget = true;
    return { target, cam: new THREE.PerspectiveCamera(), size: new THREE.Vector2(), none: new THREE.Texture() };
  }, []);
  const floor = useRef<THREE.Mesh>(null);

  useEffect(() => {
    let live = true;
    const made: { dispose: () => void }[] = [];
    Promise.all([sculpt("car"), sculpt("wheel"), document.fonts.ready]).then(
      ([body, wheel]) => {
        made.push(body, wheel);
        if (!live) return made.forEach((m) => m.dispose());
        const sans = getComputedStyle(document.body).fontFamily;
        problems.forEach((p, i) => {
          for (const good of [true, false]) {
            const t = new THREE.CanvasTexture(art(p, i, good, sans));
            t.colorSpace = THREE.SRGBColorSpace;
            t.anisotropy = 8;
            gl.initTexture(t);
            made.push(t);
            signMats[i].uniforms[good ? "uGood" : "uBad"].value = t;
          }
        });
        setCar({ body, wheel });
      },
      () => null,
    );
    return () => {
      live = false;
      made.forEach((m) => m.dispose());
    };
  }, [gl, problems, signMats]);
  useEffect(() => () => [box, ground, paint, loop, halo, halos, mirror.target, ...signMats, ...boardGlow].forEach((d) => d.dispose()), [box, ground, paint, loop, halo, halos, mirror, signMats, boardGlow]);

  useFrame((state, delta) => {
    if (!car || !man.geometry) return;
    const s = st.current;
    const dt = Math.min(delta, 1 / 24);
    const k = (rate: number) => 1 - Math.exp(-dt * rate);
    const ask = drive.current!;
    const narrow = state.size.width < state.size.height * 1.1;
    s.t += dt;
    s.x += (state.pointer.x - s.x) * k(3);
    s.y += (state.pointer.y - s.y) * k(3);
    s.mess = THREE.MathUtils.clamp(s.mess + (messy ? dt : -dt) / 1.5, 0, 1);

    // Where the car should stop: always the next time that sign comes round.
    const at = (i: number) => SIGNS[i] - STOP;
    if (ask.stop !== s.asked) s.stop = s.asked = ask.stop;
    let left = mod(at(s.stop) - s.d, LOOP);
    if (left > LOOP - 2.5) left -= LOOP;
    if (ask.hold && left < 9) {
      s.stop = (s.stop + 1) % SIGNS.length;
      ask.stop = s.asked = s.stop;
    }
    // While driving, the project shown is the next sign still ahead.
    const shown = ask.hold ? SIGNS.reduce((a, v, i) => (mod(v - s.d, LOOP) < mod(SIGNS[a] - s.d, LOOP) ? i : a), 0) : s.stop;
    if (shown !== s.shown) onStop((s.shown = shown));
    const top = ask.hold ? 21 : 17;
    const want = ask.hold ? top : Math.max(0, Math.min(top, left * 1.05 - 0.1));
    s.v += (want * (1 - s.mess * 0.45) - s.v) * k(want > s.v ? 1.3 : 3.2);
    s.d += s.v * dt;

    const d = s.d, turn = -heading(d), lane = 1.75;
    const px = roadX(d) + lane * Math.cos(turn), pz = -d - lane * Math.sin(turn);
    const shake = s.mess * Math.min(1, s.v / 6);
    const c = cars.current[0]!;
    s.yaw += (turn - s.yaw) * k(6);
    c.position.set(px, Math.sin(s.t * 23) * 0.035 * shake + Math.sin(s.t * 1.7) * 0.006, pz);
    c.rotation.set(Math.sin(s.t * 13) * 0.02 * shake + (want - s.v) * 0.0022, s.yaw, Math.sin(s.t * 17) * 0.025 * shake + s.mess * 0.03, "YXZ");
    wheels.current.forEach((w, i) => w && (w.rotation.x = (i % 2 ? 1 : -1) * (i < 4 ? d : s.other) * 2.6));

    // The other car: across the road in the mess, on its way when sorted.
    const o = cars.current[1];
    if (o) {
      s.other += (1 - s.mess) * 11 * dt;
      const ahead = mod(s.other * -1 - d, LOOP * 2) - 12, od = d + ahead, ot = -heading(od);
      const sm = s.mess * s.mess * (3 - 2 * s.mess);
      const jam = d + 8.4, jt = -heading(jam);
      o.position.set(THREE.MathUtils.lerp(roadX(od) - lane * Math.cos(ot), roadX(jam) - 2.3, sm), 0.02 + sm * 0.1, THREE.MathUtils.lerp(-od, -jam, sm));
      o.rotation.set(0, THREE.MathUtils.lerp(ot + Math.PI, jt + Math.PI + 0.95, sm), sm * 0.09);
      // It changes places only while it is out of sight.
      o.visible = s.mess > 0.97 || s.mess < 0.03 || ahead < 60;
    }

    const u = shared;
    u.uTime.value = s.t;
    u.uMess.value = s.mess;
    u.uCalm.value = (1 - s.mess) * (1 - s.mess);
    u.uCar.value.set(px, 0, pz);
    u.uAim.value.set(-Math.sin(s.yaw), 0, -Math.cos(s.yaw));
    // Loose wiring: the headlights stutter until things are sorted.
    u.uBeam.value = s.mess > 0.5 ? (Math.sin(s.t * 31) * Math.sin(s.t * 7.3) > 0.55 ? 0.15 : 0.6) : 1;
    paint.uniforms.uTime.value = s.t;
    const lap = Math.floor(d / LOOP);
    loops.current.forEach((m, i) => m && (m.position.z = -(lap - 1 + i) * LOOP));
    land.current!.position.set(0, 0, -d);

    signs.current.forEach((g, i) => {
      const z = d - 16 + mod(SIGNS[i] - d + 16, LOOP);
      g!.position.set(roadX(z), 0, -z);
      g!.rotation.y = -heading(z);
      const far = THREE.MathUtils.clamp((z - d) / 45, 0, 1);
      const m = THREE.MathUtils.smoothstep(THREE.MathUtils.clamp(s.mess * 1.6 - 0.6 * (1 - far), 0, 1), 0, 1);
      const side = i % 2 ? 1 : -1;
      boards.current[i]!.rotation.z = side * m * (0.17 + 0.012 * Math.sin(s.t * 1.1 + i));
      boards.current[i]!.position.y = 5.3 - m * 0.45;
      signMats[i].uniforms.uMix.value = 1 - m;
    });

    // Ali waits at the stop the car is heading for.
    const here = s.aliAt === s.stop;
    s.aliShow = THREE.MathUtils.clamp(s.aliShow + (here ? dt * 0.8 : -dt * 2.4), 0, 1);
    if (!here && s.aliShow === 0) s.aliAt = s.stop;
    const az = d - 12 + mod(SIGNS[s.aliAt] - STOP + (narrow ? 4.5 : 1.6) - d + 12, LOOP), near = az - d < 14;
    const a = ali.current!;
    a.position.set(roadX(az) - (narrow ? 4.2 : 4.5), 0.02, -az);
    a.rotation.y = 0.32 + s.x * 0.2;
    const mu = man.body.uniforms;
    mu.uTime.value = man.pad.uniforms.uTime.value = s.t;
    mu.uShow.value = s.aliShow;
    man.pad.uniforms.uShow.value = s.aliShow;
    mu.uLift.value += ((messy ? 0 : 1) - mu.uLift.value) * k(3);
    mu.uWave.value += ((!messy && near && s.v > 0.8 ? 1 : 0) - mu.uWave.value) * k(4);
    (mu.uLook.value as THREE.Vector2).set(0.25 + s.x * 0.4, -0.05 - s.y * 0.15);

    // Loose paper blows about until it is filed.
    const p = papers.current!;
    for (let i = 0; i < p.count; i++) {
      const r = (n: number) => mod(Math.sin(i * 12.9898 + n * 78.233) * 43758.5453, 1);
      const o3 = s.m, blow = s.t * (0.5 + r(1));
      o3.position.set(px + (r(2) - 0.5) * 13 + Math.sin(blow * 1.3 + i) * 0.8, 0.4 + r(3) * 4.6 * s.mess + Math.sin(blow * 1.7 + i) * 0.35, pz - 9 + mod(r(4) * 18 + blow * 0.7, 18));
      o3.rotation.set(blow * 1.1 + i, blow * 0.8, i);
      o3.scale.setScalar(Math.max(0.0001, s.mess * (0.5 + r(5) * 0.5)));
      o3.updateMatrix();
      p.setMatrixAt(i, o3.matrix);
    }
    p.instanceMatrix.needsUpdate = true;
    p.visible = s.mess > 0.02;

    // The camera follows a little late and looks up at the sign.
    const cam = state.camera as THREE.PerspectiveCamera;
    const back = narrow ? 12 : 8.6, cd = d - back;
    const rate = k(5);
    cam.position.x += (roadX(cd) + (narrow ? 0.2 : 0.4) + s.x * 1.1 - cam.position.x) * rate;
    cam.position.y += ((narrow ? 3.3 : 2.5) + s.y * 0.5 - cam.position.y) * rate;
    cam.position.z = -cd + s.v * 0.05;
    const ld = d + 8;
    s.look.set(roadX(ld) * 0.6 + roadX(d) * 0.4 + (narrow ? 0.2 : 0), narrow ? 1.9 : 2.3, -ld);
    cam.lookAt(s.look);
    const fov = (narrow ? 56 : 43) + Math.min(9, s.v * 0.5);
    if (Math.abs(cam.fov - fov) > 0.02) {
      cam.fov += (fov - cam.fov) * k(4);
      cam.updateProjectionMatrix();
    }

    // The same view from under the ground.
    gl.getDrawingBufferSize(mirror.size);
    halo.uniforms.uScale.value = mirror.size.y * 3.4;
    const w = Math.round(mirror.size.x * 0.45), h = Math.round(mirror.size.y * 0.45);
    if (mirror.target.width !== w || mirror.target.height !== h) mirror.target.setSize(w, h);
    const mc = mirror.cam;
    mc.copy(cam, false);
    mc.position.set(cam.position.x, -cam.position.y, cam.position.z);
    mc.up.set(0, 1, 0);
    mc.lookAt(s.look.x, -s.look.y, s.look.z);
    mc.updateProjectionMatrix();
    mc.updateMatrixWorld();
    u.uMirrorVP.value.multiplyMatrices(mc.projectionMatrix, mc.matrixWorldInverse);
    u.uMirror.value = mirror.none;
    u.uPass.value = 1;
    floor.current!.visible = false;
    gl.setRenderTarget(mirror.target);
    gl.render(state.scene, mc);
    gl.setRenderTarget(null);
    floor.current!.visible = true;
    u.uPass.value = 0;
    u.uMirror.value = mirror.target.texture;
    if (++s.frames === 3) onReady();
  });

  const vehicle = (n: number) => (
    <group key={n} ref={(g) => void (cars.current[n] = g)}>
      {car ? <mesh geometry={car.body} material={paint} /> : null}
      {car
        ? [-1.38, 1.36].flatMap((z, zi) =>
            [-1, 1].map((x, xi) => (
              <group key={`${zi}${xi}`} position={[x * 0.83, 0.385, z]} rotation-y={x < 0 ? Math.PI : 0}>
                <group ref={(g) => void (wheels.current[n * 4 + zi * 2 + xi] = g)}>
                  <mesh geometry={car.wheel} material={paint} />
                </group>
              </group>
            )),
          )
        : null}
      <mesh position-y={0.035} rotation-x={-Math.PI / 2} renderOrder={1}>
        <planeGeometry args={[2.5, 5.1]} />
        <shaderMaterial transparent depthWrite={false} vertexShader={`varying vec2 vUv; void main(){ vUv = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }`} fragmentShader={`varying vec2 vUv; void main(){ vec2 q = abs(vUv - 0.5) * 2.0; gl_FragColor = vec4(0.0, 0.0, 0.0, 0.85 * smoothstep(1.0, 0.6, q.x) * smoothstep(1.0, 0.75, q.y)); }`} />
      </mesh>
    </group>
  );

  return (
    <>
      <group ref={land}>
        <mesh material={ground} renderOrder={-2} frustumCulled={false}>
          <sphereGeometry args={[150, 24, 16]} />
        </mesh>
        <mesh ref={floor} material={ground} rotation-x={-Math.PI / 2} position-y={-0.06} renderOrder={-1}>
          <circleGeometry args={[149, 48]} />
        </mesh>
      </group>
      {[0, 1, 2].map((i) => (
        <mesh key={i} ref={(m) => void (loops.current[i] = m)} geometry={loop} material={box} frustumCulled={false}>
          <points geometry={halos} material={halo} frustumCulled={false} renderOrder={2} />
        </mesh>
      ))}
      {problems.map((p, i) => (
        <group key={p.id} ref={(g) => void (signs.current[i] = g)}>
          {[-1, 1].map((x) => (
            <mesh key={x} position={[x * 4.25, 3.75, -0.12]}>
              <boxGeometry args={[0.2, 7.5, 0.2]} />
              <meshBasicMaterial color="#1b2342" />
            </mesh>
          ))}
          <group ref={(g) => void (boards.current[i] = g)}>
            <mesh material={signMats[i]} onClick={(e) => e.delta < 6 && onOpen(i)} onPointerOver={() => void (gl.domElement.style.cursor = "pointer")} onPointerOut={() => void (gl.domElement.style.cursor = "")}>
              <planeGeometry args={[7.9, 4.166]} />
            </mesh>
            <mesh material={boardGlow[i]} position-z={-0.15} renderOrder={2}>
              <planeGeometry args={[15.2, 11.6]} />
            </mesh>
            <mesh position-z={-0.07}>
              <boxGeometry args={[8.1, 4.37, 0.12]} />
              <meshBasicMaterial color="#232c52" />
            </mesh>
          </group>
        </group>
      ))}
      {(low ? [0] : [0, 1]).map(vehicle)}
      <group ref={ali}>
        <group scale={MAN} position-y={FIGURE_HEIGHT * MAN}>
          {man.geometry ? <mesh geometry={man.geometry} material={man.body} /> : null}
        </group>
        <mesh material={man.pad} rotation-x={-Math.PI / 2} position-y={0.02}>
          <circleGeometry args={[0.85, 48]} />
        </mesh>
      </group>
      <instancedMesh ref={papers} args={[undefined, undefined, low ? 24 : 44]} frustumCulled={false}>
        <planeGeometry args={[0.42, 0.56]} />
        <meshBasicMaterial color="#cdd6f5" side={THREE.DoubleSide} />
      </instancedMesh>
      {/* Lets these shaders compile before their sculpts arrive. */}
      {car && man.geometry ? null : (
        <>
          <mesh material={paint} scale={0.0001}>
            <planeGeometry />
          </mesh>
          <mesh material={man.body} scale={0.0001}>
            <planeGeometry />
          </mesh>
        </>
      )}
    </>
  );
}

export default function RoadScene({ live, onLive, onLost, ...world }: Props & { live: boolean; onLive: () => void; onLost: () => void }) {
  const [warm, setWarm] = useState(false);
  const onWarm = useCallback(() => setWarm(true), []);
  return (
    <Canvas
      flat
      camera={{ fov: 43, near: 0.3, far: 320, position: [0, 2.5, 4] }}
      dpr={[1, decidePerfLevel() === "low" ? 1.5 : 1.75]}
      frameloop={warm && live ? "always" : "never"}
      onCreated={(s) => {
        quietGL(s);
        s.gl.domElement.addEventListener("webglcontextlost", onLost);
      }}
      style={{ touchAction: "pan-y" }}
    >
      <World {...world} onReady={onLive} />
      <Pace />
      <Warm onWarm={onWarm} />
    </Canvas>
  );
}
