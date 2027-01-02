/* One mess, sorted in four steps by the same 240 pieces: a heap with one thing
 * in it nobody had noticed, a plan, the product, and the result. They follow
 * the reader's scroll, and give way when a hand goes through them. */
import * as THREE from "three";
import { RoundedBoxGeometry } from "three/examples/jsm/geometries/RoundedBoxGeometry.js";
import { perf } from "@/lib/perf";
import { studio } from "./film";
import { box, forLive, set, word } from "./parts";

export const PIECES = 240;
const S = 0.46;
const INK = { white: "#eef0fb", blue: "#2f4dff", sky: "#9fb0ff", navy: "#1a2450", orange: "#ff5a1c" };
type Ink = keyof typeof INK;
type Spot = [x: number, y: number, z: number, size: number, ink: Ink];
const { clamp, damp } = THREE.MathUtils;
const chance = (i: number, n: number) => {
  const x = Math.sin(i * 127.1 + n * 311.7) * 43758.5453;
  return x - Math.floor(x);
};
const ease = (a: number, b: number, x: number) => {
  const t = clamp((x - a) / (b - a), 0, 1);
  return t * t * t * (t * (t * 6 - 15) + 10);
};

/** Where every piece belongs at each step. The first is always the same one: the decision. */
export const shapes: Spot[][] = [
  // A heap. The one that matters is at the bottom of it.
  (() => {
    const all: Spot[] = [];
    for (let x = -7; x <= 7; x++) for (let y = 0; y < 7; y++) for (let z = -6; z <= 6; z++) {
      const i = all.length, j = S * 1.18;
      all.push([x * j + (chance(i, 1) - 0.5) * 0.3, 0.26 + y * j * 0.96, z * j + (chance(i, 2) - 0.5) * 0.3, 0.8 + chance(i, 3) * 0.5, (["white", "blue", "navy", "sky", "blue", "white", "navy"] as Ink[])[Math.floor(chance(i, 4) * 7)]]);
    }
    const far = (p: Spot) => (p[0] / 1.35) ** 2 + (p[1] * 1.5) ** 2 + p[2] ** 2;
    return [[0, 0.3, 0.6, 1, "orange"] as Spot, ...all.sort((a, b) => far(a) - far(b)).slice(0, PIECES - 1)];
  })(),
  // The plan: three screens in outline, joined up, over a tidy sheet.
  (() => {
    const out: Spot[] = [], g = 0.4;
    const at = (s: number, x: number, y: number, ink: Ink) => out.push([(s - 1) * 4.15 + (x - 3.5) * g, 0.5 + y * g, 0.4, 0.66, ink]);
    at(2, 3.5, 2, "orange");
    for (let s = 0; s < 3; s++) {
      for (let x = 0; x < 8; x++) (at(s, x, 0, "white"), at(s, x, 10, "white"));
      for (let y = 1; y < 10; y++) (at(s, 0, y, "white"), at(s, 7, y, "white"));
      for (let x = 2; x < 6; x++) at(s, x, 8.3, "sky");
      if (s === 0) for (let y = 0; y < 3; y++) for (let x = 0; x < 3; x++) at(s, 2 + x * 1.5, 2.2 + y * 1.8, "blue");
      if (s === 1) for (let i = 0; i < 9; i++) at(s, 2 + (i % 3) * 1.5, 2.2 + Math.floor(i / 3) * 1.8, i === 4 ? "blue" : "sky");
      if (s === 2) for (let i = 0; i < 8; i++) at(s, 2 + (i % 4), 4.2 + Math.floor(i / 4) * 1.6, "blue");
    }
    for (const s of [0, 1]) for (let i = 0; i < 3; i++) out.push([(s - 0.5) * 4.15 + (i - 1) * 0.32, 2.5, 0.4, 0.42, "orange"]);
    const left = PIECES - out.length, wide = 11;
    for (let i = 0; i < left; i++) out.push([((i % wide) - (wide - 1) / 2) * 1.05, 0.06, 2.3 - Math.floor(i / wide) * 0.95, 0.26, "navy"]);
    return out;
  })(),
  // The product: the same pieces, filled in. Twenty across, twelve down.
  (() => {
    const out: Spot[] = [], rows = [
      "bbbbbbbbbbbbbbbbbbbw",
      "nnnnssssssssssssssss",
      "nwwnswwwwwwwswwwwwws",
      "nnnnswbbbwwwswwwwbws",
      "nwwnswbbbwwwswwwbbws",
      "nnnnswwwwwwwswwbbbws",
      "nwwnswssswwwswbbbbws",
      "nnnnswwwwwwwswwwwwws",
      "nnnnssssssssssssssss",
      "nnnnsooooosswwwwwwws",
      "nnnnsooooosswwwwwwws",
      "nnnnssssssssssssssss",
    ], ink: Record<string, Ink> = { b: "blue", n: "navy", s: "sky", w: "white", o: "orange" }, up: Record<string, number> = { b: 0.3, n: 0, s: 0, w: 0.18, o: 0.5 };
    rows.forEach((r, y) => [...r].forEach((c, x) => out.push([(x - 9.5) * S, 0.3 + (11 - y) * S, up[c], 1, ink[c]])));
    const first = out.findIndex((p) => p[4] === "orange");
    out.unshift(...out.splice(first, 1));
    return out;
  })(),
  // What happened: 48 pieces before, 192 after. It really is four times as much.
  (() => {
    const out: Spot[] = [], tower = (x: number, high: number, ink: (y: number) => Ink) => {
      for (let y = 0; y < high; y++) for (let i = 0; i < 16; i++) out.push([x + ((i % 4) - 1.5) * S, 0.24 + y * S, (Math.floor(i / 4) - 1.5) * S, 1, ink(y)]);
    };
    tower(2.1, 12, (y) => (y === 11 ? "orange" : y > 7 ? "sky" : "blue"));
    tower(-2.5, 3, () => "white");
    out.unshift(...out.splice(12 * 16 - 1, 1));
    return out;
  })(),
];

/** `at` is how far the reader is, in steps: 1.5 is the middle of the second. `free` is the part of the height without words, 0 to 1. */
export async function sortScene(canvas: HTMLCanvasElement, at: { current: number }, free: { current: [top: number, foot: number] }, onLost: () => void) {
  forLive();
  const small = perf.level === "low" || matchMedia("(pointer: coarse)").matches;
  let gone = false;
  const { gl, scene, room, dress, draw, resize, warm, end } = studio(canvas, small ? 420 : 640, () => !gone && onLost());
  await room("blue");
  dress("blue");
  const cam = new THREE.PerspectiveCamera(24, 1, 1, 90), table = new THREE.Group();
  const paint = new THREE.MeshPhysicalMaterial({ roughness: 0.26, metalness: 0.35, clearcoat: 0.8, clearcoatRoughness: 0.08 });
  const all = new THREE.InstancedMesh(new RoundedBoxGeometry(S * 0.95, S * 0.95, S * 0.95, 3, 0.07), paint, PIECES);
  all.castShadow = all.receiveShadow = true;
  all.frustumCulled = false;
  // Lit from inside, so it can be found.
  const glow = new THREE.PointLight("#ff6a2b", 0, 7, 1.6);
  const bar = (turn: number) => box(0.24, 1.12, 0.4, "#f4f5ff", { at: [0.72, -0.08, 0], turn: [0, 0, turn], r: 0.04 });
  const four = set({ at: [0, 0, 0] }, word("4", 1.5, "#f4f5ff", { at: [-0.5, 0, 0], mid: true }), bar(Math.PI / 4), bar(-Math.PI / 4));
  four.position.set(-2.5, 2.75, 0);
  four.scale.setScalar(0.001);
  table.add(all, glow, four);
  scene.add(table);

  const inks = Object.fromEntries(Object.entries(INK).map(([k, v]) => [k, new THREE.Color(v)])) as Record<Ink, THREE.Color>;
  // Which piece goes where: near to near on the way to the heap, then as the plan is drawn.
  const order = shapes.map((s, k) => {
    const rest = s.map((_, i) => i).slice(1);
    // The same left-to-right order every time, lightly shuffled, so nothing has to cross the whole stage.
    rest.sort((a, b) => s[a][0] + chance(a, k + 20) * 1.6 - (s[b][0] + chance(b, k + 20) * 1.6));
    return [0, ...rest];
  });
  const bits = Array.from({ length: PIECES }, (_, i) => ({
    spots: shapes.map((s, k) => s[order[k][i]]),
    at: new THREE.Vector3(), speed: new THREE.Vector3(), turn: new THREE.Euler(), spin: new THREE.Vector3(),
    // How it lies in the heap.
    lie: [(chance(i, 11) - 0.5) * 2.4, chance(i, 12) * 3, (chance(i, 13) - 0.5) * 2.4] as const,
    late: chance(i, 14),
  }));
  const v = new THREE.Vector3(), w = new THREE.Vector3(), q = new THREE.Quaternion(), m = new THREE.Matrix4(), size = new THREE.Vector3(), c = new THREE.Color();
  const ray = new THREE.Raycaster(), ndc = new THREE.Vector2();
  let hand = false, live = false, raf = 0, last = 0, seen = clamp(at.current, 0, 4), scale = 1, tall = false, first = true;
  const lean = { x: 0, y: 0, tx: 0, ty: 0 };

  const step = (dt: number) => {
    seen = damp(seen, clamp(at.current, 0, 4), 6, dt);
    let moving = Math.abs(seen - at.current) > 0.002;
    // The first step has two halves: a heap, and then the one thing in it.
    const found = ease(0.3, 0.62, seen), from = clamp(Math.floor(seen - 0.5), 0, 3), to = Math.min(3, from + 1);
    const way = clamp((seen - from - 0.5 - 0.24) / 0.5, 0, 1);
    const still = 1 - Math.exp(-7 * dt);
    bits.forEach((b, i) => {
      const a = b.spots[from], z = b.spots[to];
      // A wave from left to right, and a small climb on the way.
      const lag = i ? clamp((z[0] + 6) / 12, 0, 1) * 0.38 + b.late * 0.14 : 0.3, t = ease(lag, lag + 0.46, way), arc = Math.sin(t * Math.PI);
      v.set(a[0] + (z[0] - a[0]) * t, a[1] + (z[1] - a[1]) * t + arc * (0.5 + b.late * 1.5), a[2] + (z[2] - a[2]) * t + arc * (b.late - 0.3) * 3);
      const heap = from === 0 ? 1 - t : 0;
      if (heap && found) {
        if (!i) v.y += found * heap * 3.3;
        else {
          // The rest make room for it.
          const r = Math.hypot(a[0], a[2] - 0.6) || 0.1, out = found * heap * (1.25 / (0.55 + r * 0.55));
          v.x += (a[0] / r) * out;
          v.z += ((a[2] - 0.6) / r) * out;
          v.y *= 1 - found * heap * 0.28 * Math.exp(-r * 0.5);
        }
      }
      if (hand) {
        // Pushed off the line of sight of the pointer.
        w.copy(b.at).sub(ray.ray.origin);
        const along = w.dot(ray.ray.direction);
        w.addScaledVector(ray.ray.direction, -along);
        const d = w.length();
        if (d < 1.25) {
          b.speed.addScaledVector(w.divideScalar(d || 1), (1.25 - d) * 120 * dt);
          b.spin.x += (b.late - 0.5) * 60 * (1.25 - d) * dt;
          b.spin.z += (0.5 - b.late) * 50 * (1.25 - d) * dt;
          moving = true;
        }
      }
      if (first) b.at.copy(v);
      b.speed.addScaledVector(v.sub(b.at), 62 * dt).multiplyScalar(Math.exp(-9 * dt));
      b.at.addScaledVector(b.speed, dt);
      if (b.at.y < 0.16) {
        b.at.y = 0.16;
        if (b.speed.y < 0) b.speed.y *= -0.35;
      }
      const lie = i ? heap : heap * (1 - found);
      b.spin.x += (b.lie[0] * lie + arc * (b.late - 0.5) * 7 - b.turn.x) * 50 * dt;
      b.spin.y += (b.lie[1] * lie + (i ? 0 : found * heap * 0.8) - b.turn.y) * 50 * dt;
      b.spin.z += (b.lie[2] * lie - b.turn.z) * 50 * dt;
      b.spin.multiplyScalar(Math.exp(-9 * dt));
      if (first) b.turn.set(b.lie[0] * lie, b.lie[1] * lie, b.lie[2] * lie);
      b.turn.x += b.spin.x * dt;
      b.turn.y += b.spin.y * dt;
      b.turn.z += b.spin.z * dt;
      if (b.speed.lengthSq() > 4e-4 || b.spin.lengthSq() > 1e-3) moving = true;
      size.setScalar((a[3] + (z[3] - a[3]) * t) * (i ? 1 : 1 + found * heap * 0.9));
      all.setMatrixAt(i, m.compose(b.at, q.setFromEuler(b.turn), size));
      c.copy(inks[a[4]]).lerp(inks[z[4]], t);
      // It shines once it has been found.
      if (!i) c.multiplyScalar(1 + 1.6 * found * (1 - ease(1, 2, seen)));
      all.setColorAt(i, c);
    });
    glow.position.copy(bits[0].at);
    glow.intensity = 17 * found * (1 - ease(1.1, 1.9, seen));
    all.instanceMatrix.needsUpdate = true;
    all.instanceColor!.needsUpdate = true;
    const big = Math.max(0.001, ease(3.25, 3.5, seen)), now = four.scale.x + (big - four.scale.x) * still;
    four.scale.setScalar(now);
    four.visible = now > 0.01;
    if (Math.abs(big - now) > 0.004) moving = true;
    lean.x = damp(lean.x, lean.tx, 4, dt);
    lean.y = damp(lean.y, lean.ty, 4, dt);
    if (Math.abs(lean.x - lean.tx) + Math.abs(lean.y - lean.ty) > 0.003) moving = true;
    // It is walked round a little as it is sorted, and stands square when it is read.
    table.rotation.y = -0.5 * (1 - ease(0.7, 1.3, seen)) + 0.42 * ease(2.8, 3.4, seen) - 0.14 * ease(1.8, 2.3, seen) + lean.x * 0.16;
    first = false;
    return moving;
  };
  const camera = () => {
    const wide = canvas.clientWidth / Math.max(1, canvas.clientHeight);
    tall = wide < 1;
    cam.aspect = wide;
    cam.fov = tall ? 42 : 24;
    // Near enough to fill the part of the screen that is free of words: the plan is the widest, so it steps back for that.
    const hold = 8.2 + 3.6 * ease(0.85, 1.3, seen) - 1.6 * ease(1.85, 2.3, seen) - 1.8 * ease(2.85, 3.3, seen);
    const [top, foot] = free.current, high = Math.max(0.2, foot - top);
    const t = Math.tan((cam.fov * Math.PI) / 360) * 2, far = clamp(Math.max(hold / (t * wide * (tall ? 0.96 : 0.57)), 6.3 / (t * high)), 12, 48);
    cam.position.set(lean.x * 1.2, 4.6 + lean.y * -0.8 + (tall ? 1.5 : 0), far);
    cam.lookAt(0, 2.5, 0);
    // (The sizes here also set the picture's proportions.)
    cam.setViewOffset(wide, 1, tall ? 0 : -0.19 * wide, (tall ? 0.48 : 0.5) - (top + foot) / 2, wide, 1);
    cam.updateMatrixWorld();
  };
  const pace = { n: 0, ms: 0 };
  const fit = () => {
    if (!canvas.clientWidth) return;
    resize(canvas.clientWidth, canvas.clientHeight, Math.min(devicePixelRatio, 1.25) * scale);
    wake();
  };
  const frame = (now: number) => {
    raf = 0;
    if (!live || gone) return;
    const gap = last ? now - last : 16, dt = Math.min(gap, 50) / 2000;
    last = now;
    camera();
    if (hand) ray.setFromCamera(ndc, cam);
    // The pointer's line, as the turned table sees it.
    if (hand) ray.ray.applyMatrix4(m.copy(table.matrixWorld).invert());
    const a = step(dt), b = step(dt);
    gl.shadowMap.needsUpdate = true;
    draw(cam);
    if (gap < 200 && ++pace.n && (pace.ms += gap) && pace.n === 40) {
      if (pace.ms / 40 > 21 && scale > 0.6) ((scale *= 0.76), fit());
      pace.n = pace.ms = 0;
    }
    if (a || b) raf = requestAnimationFrame(frame);
    else last = 0;
  };
  const wake = () => {
    if (live && !raf && !gone) raf = requestAnimationFrame(frame);
  };
  camera();
  step(0.001);
  four.visible = true;
  await warm(cam);
  const watch = new ResizeObserver(fit);
  watch.observe(canvas);
  resize(canvas.clientWidth, canvas.clientHeight, small ? 1 : 1.25);
  gl.shadowMap.needsUpdate = true;
  draw(cam);

  return {
    wake,
    live(now: boolean) {
      live = now;
      last = 0;
      wake();
    },
    /** A hand at this place on the screen, or none. */
    hand(x?: number, y?: number, mouse = true) {
      hand = x !== undefined;
      if (hand) {
        const b = canvas.getBoundingClientRect();
        ndc.set(((x! - b.left) / b.width) * 2 - 1, 1 - ((y! - b.top) / b.height) * 2);
      }
      [lean.tx, lean.ty] = hand && mouse ? [ndc.x, ndc.y] : [0, 0];
      wake();
    },
    /** Back to a mess, for a moment. */
    mess() {
      for (const b of bits) {
        const k = 9 + b.late * 15, a = b.late * 50;
        b.speed.add(v.set(Math.cos(a) * k * 0.9 + b.at.x * 2, k, Math.sin(a) * k * 0.7));
        b.spin.add(w.set(Math.sin(a), Math.cos(a * 2), Math.cos(a)).multiplyScalar(26));
      }
      wake();
    },
    end() {
      gone = true;
      cancelAnimationFrame(raf);
      watch.disconnect();
      all.geometry.dispose();
      all.dispose();
      paint.dispose();
      four.traverse((o) => o instanceof THREE.Mesh && o.geometry.dispose());
      end();
    },
  };
}
