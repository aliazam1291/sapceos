/* A cover that can be played with. The same set the picture was taken of
 * (scenes.ts), drawn as it moves: spin it, pick a piece up and throw it, tap
 * one, or take the whole thing apart. It draws only while something moves. */
import * as THREE from "three";
import { perf } from "@/lib/perf";
import { studio } from "./film";
import { forLive, type Shot } from "./parts";
import { covers } from "./scenes";

export const SHAPE = 1200 / 796;
const TURN = Math.PI * 2;
const { clamp, damp } = THREE.MathUtils;

type Piece = {
  it: THREE.Object3D;
  home: THREE.Vector3;
  facing: THREE.Quaternion;
  /** From its own origin to its middle, so it tumbles about the middle. */
  mid: THREE.Vector3;
  /** Where it goes when the set is taken apart. */
  away: THREE.Vector3;
  tilt: THREE.Vector3;
  at: THREE.Vector3;
  speed: THREE.Vector3;
  turn: THREE.Vector3;
  spin: THREE.Vector3;
  lift: number;
  wait: number;
};

/** Always the same scatter for the same piece. */
const chance = (i: number, n: number) => {
  const x = Math.sin(i * 127.1 + n * 311.7) * 43758.5453;
  return x - Math.floor(x);
};

/** What can be picked up. A set that is all one group is opened first. */
const loose = (things: THREE.Object3D[]): THREE.Object3D[] =>
  things.length > 2 ? things : things.flatMap((t) => (!(t instanceof THREE.Mesh) && t.children.length > 2 && !t.rotation.x && !t.rotation.z ? t.children : [t]));

function pieces(things: THREE.Object3D[]): Piece[] {
  const sizes: number[] = [];
  const all = loose(things).map((it, i): Piece => {
    it.updateMatrix();
    // Its middle as its parent sees it.
    const was = it.parent;
    it.removeFromParent();
    const box = new THREE.Box3().setFromObject(it), mid = box.getCenter(new THREE.Vector3()).sub(it.position);
    sizes.push(box.getSize(new THREE.Vector3()).length());
    was?.add(it);
    return {
      it, mid, home: it.position.clone(), facing: it.quaternion.clone(), away: new THREE.Vector3(), lift: 0, wait: 0,
      tilt: new THREE.Vector3(chance(i, 1) - 0.5, chance(i, 2) - 0.5, chance(i, 3) - 0.5).multiplyScalar(1.5),
      at: new THREE.Vector3(), speed: new THREE.Vector3(), turn: new THREE.Vector3(), spin: new THREE.Vector3(),
    };
  });
  const middle = all.reduce((v, p) => v.add(p.home).add(p.mid), new THREE.Vector3()).divideScalar(all.length);
  const top = Math.max(...all.map((p) => p.home.y + p.mid.y)) || 1;
  all.forEach((p, i) => {
    const c = p.home.clone().add(p.mid);
    // Outwards, and the higher it stood the higher it floats: it still reads as the same thing.
    p.away.set((c.x - middle.x) * 0.16 + (chance(i, 4) - 0.5) * 0.5, 0.3 + (c.y / top) * 1.1 + chance(i, 5) * 0.6, (c.z - middle.z) * 0.35 + (chance(i, 6) - 0.5) * 1.6);
    // Big pieces move less, or they cover the title and leave the picture.
    const calm = clamp(2 / sizes[i], 0.22, 1);
    p.away.multiplyScalar(calm);
    p.tilt.multiplyScalar(calm);
  });
  return all;
}

export type LiveCover = Awaited<ReturnType<typeof liveCover>>;

export async function liveCover(canvas: HTMLCanvasElement, first: string, on: { lost: () => void; grab: (over: boolean, held: boolean) => void }) {
  forLive();
  const small = perf.level === "low" || matchMedia("(pointer: coarse)").matches;
  const { gl, scene, room, dress, draw: take, resize, warm, end: wrap } = studio(canvas, small ? 384 : 640, () => !gone && on.lost());
  const cam = new THREE.PerspectiveCamera(24, SHAPE, 1, 80), table = new THREE.Group();
  scene.add(table);

  const eye = new THREE.Vector3(), look = new THREE.Vector3();
  let all: Piece[] = [], whose = new Map<THREE.Object3D, Piece>();
  const load = async (id: string): Promise<Shot> => {
    const s = await (covers.find((c) => c.id === id) ?? covers[0]).shot();
    await room(s.tone);
    return s;
  };
  const unload = () => {
    table.traverse((o) => o instanceof THREE.Mesh && o.geometry.dispose());
    table.clear();
  };
  const build = (s: Shot) => {
    unload();
    dress(s.tone);
    eye.set(...(s.eye ?? [0, 3.7, 17.5]));
    look.set(...(s.look ?? [0, 2.05, 0]));
    table.add(...s.things);
    all = pieces(s.things);
    whose = new Map(all.map((p) => [p.it, p]));
  };
  build(await load(first));

  // ---- Moving
  let yaw = 0, whirl = 0, idle = 0, apart = false, live = false, raf = 0, last = 0, gone = false, scale = 1, showing = 0;
  let over: Piece | null = null, held: Piece | null = null, turning = false, fromFront = 0;
  const lean = { x: 0, y: 0, tx: 0, ty: 0 }, spot = new THREE.Vector3(0, -99, 0);
  const plane = new THREE.Plane(), grip = new THREE.Vector3(), start = new THREE.Vector3(), want = new THREE.Vector3();
  const ray = new THREE.Raycaster(), ndc = new THREE.Vector2(), v = new THREE.Vector3(), q = new THREE.Quaternion(), e = new THREE.Euler();

  const camera = () => {
    cam.position.set(eye.x + lean.x * 0.9, eye.y - lean.y * 0.7, eye.z);
    cam.lookAt(look);
    cam.updateMatrixWorld();
  };
  const step = (dt: number) => {
    let moving = false;
    for (const p of all) {
      if (p.wait > 0) {
        p.wait -= dt;
        moving = true;
        continue;
      }
      // Pieces near the pointer rise to meet it.
      const near = p === over ? 0.3 : all.length > 12 && !apart ? 0.5 * Math.exp(-((p.home.x + p.mid.x - spot.x) ** 2 + (p.home.z + p.mid.z - spot.z) ** 2) / 1.3) : 0;
      p.lift = near;
      if (p === held) v.copy(want);
      else if (apart) v.copy(p.away).setY(p.away.y + near);
      else v.set(0, near, 0);
      const k = p === held ? 190 : apart ? 34 : 46, c = p === held ? 20 : apart ? 7.5 : 6.4;
      p.speed.addScaledVector(v.sub(p.at), k * dt).multiplyScalar(Math.exp(-c * dt));
      p.at.addScaledVector(p.speed, dt);
      // The floor is hard.
      if (p !== held && !apart && p.at.y < 0) {
        p.at.y = 0;
        p.speed.y = Math.abs(p.speed.y) > 0.6 ? -p.speed.y * 0.38 : 0;
      }
      v.set(0, 0, 0);
      if (apart) v.copy(p.tilt);
      if (p === held) v.set(clamp(-p.speed.y * 0.03, -0.5, 0.5), p.turn.y, clamp(-p.speed.x * 0.04, -0.6, 0.6));
      p.spin.addScaledVector(v.sub(p.turn), 40 * dt).multiplyScalar(Math.exp(-5.5 * dt));
      p.turn.addScaledVector(p.spin, dt);
      q.setFromEuler(e.set(p.turn.x, p.turn.y, p.turn.z));
      p.it.quaternion.copy(q).multiply(p.facing);
      p.it.position.copy(p.home).add(p.at).add(p.mid).sub(v.copy(p.mid).applyQuaternion(q));
      if (p === held || p.speed.lengthSq() > 2e-4 || p.spin.lengthSq() > 2e-4 || Math.abs(p.at.y - (apart ? p.away.y : 0) - p.lift) > 0.004) moving = true;
    }
    if (!turning) {
      idle += dt;
      // Left alone, it comes back round to the front.
      if (idle > 1.3) whirl += (Math.round(yaw / TURN) * TURN - yaw) * 15 * dt;
      whirl *= Math.exp(-(idle > 1.3 ? 6.5 : 1.5) * dt);
      yaw += whirl * dt;
      if (Math.abs(whirl) > 0.002 || Math.abs(yaw - Math.round(yaw / TURN) * TURN) > 0.002) moving = true;
    }
    lean.x = damp(lean.x, lean.tx, 5, dt);
    lean.y = damp(lean.y, lean.ty, 5, dt);
    if (Math.abs(lean.x - lean.tx) + Math.abs(lean.y - lean.ty) > 0.002) moving = true;
    table.rotation.y = yaw;
    return moving || turning;
  };
  const draw = () => {
    camera();
    take(cam);
  };
  const pace = { n: 0, ms: 0 };
  const frame = (now: number) => {
    raf = 0;
    if (!live || gone) return;
    const gap = last ? now - last : 16;
    last = now;
    const dt = Math.min(gap, 50) / 1000;
    const a = step(dt / 2), b = step(dt / 2);
    gl.shadowMap.needsUpdate = true;
    draw();
    // Fewer dots when this computer cannot keep up.
    if (gap < 200 && ++pace.n && (pace.ms += gap) && pace.n === 40) {
      if (pace.ms / 40 > 21 && scale > 0.6) (scale *= 0.84), size();
      pace.n = pace.ms = 0;
    }
    if (a || b) raf = requestAnimationFrame(frame);
    else last = 0;
  };
  const wake = () => {
    if (live && !raf && !gone) raf = requestAnimationFrame(frame);
  };
  const size = () => {
    const w = canvas.clientWidth, h = canvas.clientHeight;
    if (!w || !h) return;
    resize(w, h, Math.min(devicePixelRatio, small ? 1.5 : 1.75) * scale);
    wake();
  };

  /** A hop that runs across the set. */
  const ripple = (from = -6, power = 2.6) => {
    for (const p of all) {
      p.wait = Math.abs(p.home.x + p.mid.x - from) * 0.05;
      p.speed.y += power;
    }
    wake();
  };

  // ---- The pointer
  const aim = (x: number, y: number) => {
    const b = canvas.getBoundingClientRect();
    ndc.set(((x - b.left) / b.width) * 2 - 1, 1 - ((y - b.top) / b.height) * 2);
    camera();
    ray.setFromCamera(ndc, cam);
    return b;
  };
  const hit = () => {
    const h = ray.intersectObject(table, true)[0];
    let o: THREE.Object3D | null = h?.object ?? null;
    while (o && !whose.has(o)) o = o.parent;
    return o ? { piece: whose.get(o)!, point: h.point } : null;
  };
  let lastX = 0, lastT = 0;
  const pointer = {
    move(x: number, y: number, mouse: boolean) {
      if (turning) {
        const now = performance.now(), by = (x - lastX) * 0.0085;
        yaw += by;
        whirl = damp(whirl, clamp(by / Math.max((now - lastT) / 1000, 0.008), -9, 9), 18, 0.016);
        [lastX, lastT] = [x, now];
        idle = 0;
        return wake();
      }
      aim(x, y);
      if (held) {
        if (ray.ray.intersectPlane(plane, grip)) {
          want.copy(grip).sub(start);
          // Never through the floor, never out of the picture.
          want.set(clamp(want.x, -8, 8), clamp(want.y, -held.home.y - held.mid.y + 0.4, 6), clamp(want.z, -4, 4)).applyQuaternion(q.copy(held.it.parent!.getWorldQuaternion(new THREE.Quaternion())).invert());
          want.y = Math.max(want.y, 0);
        }
        return wake();
      }
      if (!mouse) return;
      lean.tx = ndc.x;
      lean.ty = ndc.y;
      const h = hit(), was = over;
      over = h?.piece ?? null;
      if (h) spot.copy(h.point);
      else if (!ray.ray.intersectPlane(plane.set(new THREE.Vector3(0, 1, 0), -0.5), spot)) spot.set(0, -99, 0);
      (over ?? all[0]).it.parent!.worldToLocal(spot);
      if (over !== was) on.grab(!!over, false);
      wake();
    },
    down(x: number, y: number, mouse: boolean) {
      aim(x, y);
      const h = hit();
      idle = 0;
      if (h && mouse) {
        held = h.piece;
        cam.getWorldDirection(v);
        plane.setFromNormalAndCoplanarPoint(v, h.point);
        start.copy(h.point).sub(v.copy(held.at).applyQuaternion(held.it.parent!.getWorldQuaternion(new THREE.Quaternion())));
        want.copy(held.at);
      } else turning = true;
      [lastX, lastT] = [x, performance.now()];
      fromFront = yaw;
      on.grab(!!h, true);
      wake();
    },
    up(tap: boolean, x = 0, y = 0) {
      if (tap) {
        aim(x, y);
        const p = held ?? hit()?.piece;
        if (p) {
          p.speed.y += 7.5;
          // A turn behind, so it goes once round on its way back.
          p.turn.y -= TURN;
        }
        yaw = fromFront;
        whirl = 0;
      }
      if (held && !tap) held.spin.set(-held.speed.y * 0.5, held.speed.x * 0.9, -held.speed.x * 0.4);
      if (performance.now() - lastT > 90) whirl = 0;
      held = null;
      turning = false;
      idle = 0;
      on.grab(!!over, false);
      wake();
    },
    leave() {
      over = null;
      spot.set(0, -99, 0);
      lean.tx = lean.ty = 0;
      on.grab(false, false);
      wake();
    },
  };

  const watch = new ResizeObserver(size);
  const end = () => {
    gone = true;
    cancelAnimationFrame(raf);
    watch.disconnect();
    unload();
    wrap();
  };

  camera();
  await warm(cam);
  size();
  watch.observe(canvas);
  gl.shadowMap.needsUpdate = true;
  draw();

  return {
    pointer,
    /** What the picture says in its corner; the page writes it. */
    words: (id: string) => covers.find((c) => c.id === id) ?? covers[0],
    ripple,
    end,
    live(now: boolean) {
      live = now;
      last = 0;
      if (now) wake();
    },
    spin(by: number) {
      whirl += by;
      idle = 0;
      wake();
    },
    apart(now: boolean) {
      apart = now;
      all.forEach((p, i) => (p.wait = chance(i, 7) * 0.22));
      wake();
    },
    /** Another set: this one lifts off and the next one drops in. */
    async show(id: string) {
      const turn = ++showing, next = load(id);
      held = over = null;
      for (const p of all) {
        p.speed.y += 16 + chance(all.indexOf(p), 8) * 14;
        p.spin.x += (chance(all.indexOf(p), 9) - 0.5) * 14;
      }
      wake();
      const [s] = await Promise.all([next, new Promise((r) => setTimeout(r, 230))]);
      if (gone || turn !== showing) return s.things.forEach((t) => t.traverse((o) => o instanceof THREE.Mesh && o.geometry.dispose()));
      apart = false;
      yaw = whirl = 0;
      build(s);
      all.forEach((p, i) => {
        p.at.y = 6 + chance(i, 1) * 3;
        p.spin.set((chance(i, 2) - 0.5) * 7, (chance(i, 3) - 0.5) * 9, (chance(i, 4) - 0.5) * 7);
        p.wait = clamp((p.home.x + p.mid.x + 5) * 0.045, 0, 0.5) + chance(i, 5) * 0.06;
        // Out of sight until it is its turn.
        p.it.position.y = 30;
      });
      wake();
    },
  };
}
