"use client";

import { Canvas, useFrame, useThree } from "@react-three/fiber";
import { useCallback, useEffect, useMemo, useRef, useState, type RefObject } from "react";
import * as THREE from "three";
import { Pace, Warm } from "@/components/play/parts";
import { quietGL } from "@/lib/gl";
import { decidePerfLevel, perf } from "@/lib/perf";
import { flameGeometry, flameMaterial, jetGeometry, jetMaterial } from "./jet";
import { messGeometry, messMaterial, skyMaterial } from "./sky";
import type { Noise } from "./sound";

export type Phase = "ready" | "wave" | "boss" | "sorted" | "over";
export type FlyEvent = { type: "down"; slot: number } | { type: "knot"; left: number } | { type: "hit"; shield: number } | { type: "through" };
/** What the page tells the scene, and the two markers the scene moves. */
export type Controls = {
  phase: Phase;
  wave: number;
  paused: boolean;
  aim: { x: number; y: number };
  keys: Set<string>;
  fire: boolean;
  auto: boolean;
  reticle: RefObject<HTMLDivElement | null>;
  lock: RefObject<HTMLDivElement | null>;
};

const SLOTS = 3, BOLTS = 20, ORBS = 8, SPARKS = 260, STREAKS = 70;
const FAR = new THREE.Vector3(0, 0, 400);
const { damp, clamp } = THREE.MathUtils;

type Target = { at: THREE.Vector3; was: THREE.Vector3; hp: number; full: number; t: number; wait: number; hurt: number; seed: number; on: boolean };
const target = (): Target => ({ at: FAR.clone(), was: FAR.clone(), hp: 0, full: 1, t: 0, wait: 0, hurt: 0, seed: 0, on: false });

function Flight({ controls, onEvent, onNoise }: { controls: RefObject<Controls>; onEvent: (e: FlyEvent) => void; onNoise: (n: Noise | number) => void }) {
  const { camera, size } = useThree() as unknown as { camera: THREE.PerspectiveCamera; size: { width: number; height: number } };
  const kit = useMemo(() => {
    const bolt = new THREE.CylinderGeometry(0.05, 0.05, 2.6, 6).rotateX(Math.PI / 2);
    const orb = new THREE.IcosahedronGeometry(0.34, 2);
    const glow = (color: string) => new THREE.MeshBasicMaterial({ color, toneMapped: false });
    const streak = new THREE.BufferGeometry(), spark = new THREE.BufferGeometry();
    streak.setAttribute("position", new THREE.BufferAttribute(new Float32Array(STREAKS * 6), 3));
    spark.setAttribute("position", new THREE.BufferAttribute(new Float32Array(SPARKS * 3).fill(999), 3));
    spark.setAttribute("color", new THREE.BufferAttribute(new Float32Array(SPARKS * 3), 3));
    return {
      jet: jetGeometry(),
      flame: flameGeometry(),
      mine: jetMaterial("#8b919a", "#0b49d9"),
      foes: Array.from({ length: SLOTS }, () => jetMaterial("#ff5a12", "#1b1310")),
      burn: flameMaterial("#6a6cff"),
      burnFoe: flameMaterial("#ff5a1a"),
      sky: skyMaterial(perf.level === "high" ? 22 : 16),
      dome: new THREE.SphereGeometry(10, 48, 32),
      mess: messGeometry(),
      messSkin: messMaterial(),
      knot: new THREE.IcosahedronGeometry(1.15, 3),
      knotSkins: Array.from({ length: 4 }, () => glow("#ffb27a")),
      bolt,
      orb,
      boltSkin: glow("#a9bcff"),
      orbSkin: glow("#ff9a52"),
      streak,
      streakSkin: new THREE.LineBasicMaterial({ color: "#8fa6ff", transparent: true, opacity: 0.28, depthWrite: false }),
      spark,
      sparkSkin: new THREE.PointsMaterial({ size: 0.42, vertexColors: true, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, toneMapped: false }),
      flash: new THREE.MeshBasicMaterial({ color: "#ffd9b0", transparent: true, opacity: 0, depthWrite: false, blending: THREE.AdditiveBlending, toneMapped: false }),
    };
  }, []);
  useEffect(
    () => () => {
      // The jet's shape is shared and kept for the next flight.
      Object.values(kit).forEach((x) => x !== kit.jet && (Array.isArray(x) ? x.forEach((m) => m.dispose()) : x.dispose()));
    },
    [kit],
  );

  const me = useRef<THREE.Group>(null), flame = useRef<THREE.Mesh>(null), boss = useRef<THREE.Group>(null), flash = useRef<THREE.Mesh>(null);
  const foes = useRef<(THREE.Group | null)[]>([]), knots = useRef<(THREE.Mesh | null)[]>([]);
  const bolts = useRef<THREE.InstancedMesh>(null), orbs = useRef<THREE.InstancedMesh>(null);
  const g = useRef({
    phase: "ready" as Phase,
    wave: -1,
    t: 0,
    since: 0,
    way: 0,
    speed: 40,
    x: 0, y: 0, vx: 0, vy: 0,
    cx: 0, cy: 0,
    ax: 0, ay: 0,
    shake: 0,
    shield: 5,
    safe: 0,
    cool: 0,
    side: 1,
    shoot: 3,
    locked: -1,
    hold: 0,
    passed: false,
    foes: Array.from({ length: SLOTS }, target),
    knots: Array.from({ length: 4 }, target),
    bolts: Array.from({ length: BOLTS }, () => ({ at: FAR.clone(), go: new THREE.Vector3(), life: 0, to: null as Target | null })),
    orbs: Array.from({ length: ORBS }, () => ({ at: FAR.clone(), go: new THREE.Vector3(), life: 0 })),
    sparks: Array.from({ length: SPARKS }, () => ({ go: new THREE.Vector3(), life: 0, full: 1 })),
    nextSpark: 0,
    streaks: Array.from({ length: STREAKS }, (_, i) => new THREE.Vector3(Math.sin(i * 12.9) * 26, Math.sin(i * 7.7) * 15 + 1, -Math.abs(Math.sin(i * 3.1)) * 130)),
    m: new THREE.Matrix4(), q: new THREE.Quaternion(), v: new THREE.Vector3(), p: new THREE.Vector3(), one: new THREE.Vector3(1, 1, 1), none: new THREE.Vector3(0, 0, 0), ahead: new THREE.Vector3(0, 0, 1),
    look: new THREE.Vector3(0, 0.3, 0),
    aside: new THREE.Vector2(),
  });

  useFrame((_, raw) => {
    const c = controls.current, s = g.current;
    if (c.paused) return;
    const dt = Math.min(raw, 0.05);
    s.t += dt;
    s.since += dt;
    const wide = size.width / size.height, narrow = Math.min(1, wide * 0.95);

    if (c.phase !== s.phase || c.wave !== s.wave) {
      const fresh = c.phase === "wave" && c.wave >= 0 && c.wave !== s.wave;
      if (c.phase === "wave" && c.wave === 0) Object.assign(s, { shield: 5, passed: false });
      s.phase = c.phase;
      s.wave = c.wave;
      s.since = 0;
      if (fresh) s.foes.forEach((f, i) => Object.assign(f, { hp: 5, full: 5, t: 0, wait: 0.8 + i * 1.5, hurt: 0, seed: c.wave * 3 + i, on: true }));
      if (c.phase === "boss") s.knots.forEach((k, i) => Object.assign(k, { hp: 6, full: 6, t: 0, wait: 0, hurt: 0, seed: i, on: true }));
      if (c.phase === "ready" || c.phase === "over") [...s.foes, ...s.knots].forEach((f) => ((f.on = false), f.at.copy(FAR)));
      if (c.phase === "sorted") s.passed = false;
    }
    const flying = s.phase === "wave" || s.phase === "boss" || s.phase === "sorted";

    // Where you point.
    const k = c.keys, step = dt * 1.5;
    const kx = (k.has("right") ? 1 : 0) - (k.has("left") ? 1 : 0), ky = (k.has("up") ? 1 : 0) - (k.has("down") ? 1 : 0);
    if (kx || ky) {
      c.aim.x = clamp(c.aim.x + kx * step, -0.92, 0.92);
      c.aim.y = clamp(c.aim.y + ky * step, -0.75, 0.85);
    }
    s.ax = damp(s.ax, flying ? c.aim.x : 0, 14, dt);
    s.ay = damp(s.ay, flying ? c.aim.y : 0, 14, dt);

    // The jet follows on a spring and leans into its turns.
    const roam = s.phase === "sorted" ? 0 : 1;
    const toX = s.ax * 7.2 * narrow * roam, toY = (s.ay * 3.6 + 0.2) * roam;
    s.vx += ((toX - s.x) * 22 - s.vx * 8) * dt;
    s.vy += ((toY - s.y) * 22 - s.vy * 8) * dt;
    s.x += s.vx * dt;
    s.y += s.vy * dt;
    const rush = s.phase === "sorted" ? 1 : 0;
    s.speed = damp(s.speed, flying ? 75 + rush * 110 : 34, 1.6, dt);
    s.way += s.speed * dt;
    const jet = me.current!;
    jet.position.set(s.x, s.y + Math.sin(s.t * 1.3) * 0.06, 0);
    jet.rotation.set(clamp(s.vy * 0.03, -0.35, 0.35), clamp(-s.vx * 0.02, -0.3, 0.3), clamp(-s.vx * 0.06, -1.05, 1.05) + Math.sin(s.t * 0.9) * 0.025, "YXZ");
    flame.current!.scale.set(1, 1, (flying ? 2.1 : 1.3) + rush * 2 + Math.sin(s.t * 40) * 0.1);
    flame.current!.position.z = 3.2;
    onNoise(flying ? 0.6 + rush * 0.4 : 0.25);

    // Camera: round the jet on the first screen, behind it in the air.
    s.shake = damp(s.shake, 0, 5, dt);
    const sx = Math.sin(s.t * 71) * s.shake, sy = Math.sin(s.t * 57) * s.shake;
    s.cx = damp(s.cx, s.x * 0.66, 5, dt);
    s.cy = damp(s.cy, s.y * 0.7, 5, dt);
    if (flying) s.p.set(s.cx + sx, s.cy + 2.5 + sy, 12 + rush * 2);
    else {
      const a = (wide < 0.8 ? 2.55 : 2.35) + Math.sin(s.t * 0.13) * 0.4, r = wide < 0.8 ? 13 : 9.4;
      // Right of centre on a wide first screen, so the words have room.
      const off = wide < 0.8 ? 0 : 1.5 * wide;
      s.p.set(Math.sin(a) * r + Math.cos(a) * off, 1.5 + Math.sin(s.t * 0.2) * 0.5, -Math.cos(a) * r + Math.sin(a) * off);
      s.aside.set(Math.cos(a) * off, Math.sin(a) * off);
    }
    s.v.set(flying ? s.cx * 1.02 : s.aside.x, flying ? s.cy + 2.1 : wide < 0.8 ? -2 : 0.35, flying ? -20 : s.aside.y);
    const ease = flying && s.phase === "wave" && s.wave === 0 && s.since < 2.4 ? 2.4 : 9;
    camera.position.x = damp(camera.position.x, s.p.x, ease, dt);
    camera.position.y = damp(camera.position.y, s.p.y, ease, dt);
    camera.position.z = damp(camera.position.z, s.p.z, ease, dt);
    s.look.x = damp(s.look.x, s.v.x, ease, dt);
    s.look.y = damp(s.look.y, s.v.y, ease, dt);
    s.look.z = damp(s.look.z, s.v.z, ease, dt);
    camera.up.set(flying ? s.vx * 0.006 : 0, 1, 0);
    camera.lookAt(s.look);
    const fov = (wide < 0.8 ? 62 : 50) + rush * 16;
    if (Math.abs(camera.fov - fov) > 0.05) {
      camera.fov = damp(camera.fov, fov, 3, dt);
      camera.updateProjectionMatrix();
    }
    camera.updateMatrixWorld();

    kit.sky.uniforms.uWay.value = s.way;
    kit.sky.uniforms.uSide.value.set(camera.position.x, camera.position.y);
    kit.sky.uniforms.uClear.value = damp(kit.sky.uniforms.uClear.value, s.phase === "over" ? 0.05 : 0, 1.2, dt);
    kit.burn.uniforms.uTime.value = kit.burnFoe.uniforms.uTime.value = s.t;
    kit.mine.uniforms.uBurn.value = flying ? 0.8 : 0.45;
    kit.mine.uniforms.uHurt.value = damp(kit.mine.uniforms.uHurt.value, 0, 6, dt);

    // The orange jets: over your head from behind, then weaving in front.
    s.foes.forEach((f, i) => {
      const o = foes.current[i]!;
      o.visible = f.on && f.wait <= 0;
      if (!f.on) return;
      if (f.wait > 0) return void (f.wait -= dt);
      f.t += dt;
      const e = THREE.MathUtils.smoothstep(f.t, 0, 2.8), w = f.seed * 2.1, side = i % 2 ? 1 : -1;
      f.was.copy(f.at);
      f.at.set(
        (1 - e) * side * 7 * narrow + e * (Math.sin(f.t * 0.75 + w) * 12 + (i - 1) * 6) * narrow,
        (1 - e) * 5.5 + e * (1.4 + Math.sin(f.t * 1.05 + w * 1.7) * 4.6),
        18 - e * (66 + Math.sin(f.t * 0.5 + w) * 9),
      );
      if (f.was.z > 300) f.was.copy(f.at);
      o.position.copy(f.at);
      const vx = (f.at.x - f.was.x) / dt, vy = (f.at.y - f.was.y) / dt;
      o.rotation.set(clamp(vy * 0.03, -0.5, 0.5), clamp(-vx * 0.022, -0.6, 0.6), damp(o.rotation.z, clamp(-vx * 0.09, -1.3, 1.3), 5, dt), "YXZ");
      f.hurt = damp(f.hurt, 0, 9, dt);
      kit.foes[i].uniforms.uHurt.value = f.hurt;
    });

    // The last one.
    const big = boss.current!;
    big.visible = s.phase === "boss" || s.phase === "sorted";
    if (big.visible) {
      const sorted = s.phase === "sorted";
      kit.messSkin.uniforms.uTime.value = s.t;
      kit.messSkin.uniforms.uSorted.value = sorted ? clamp((s.since - 0.4) / 1.8, 0, 1) : 0;
      const e = THREE.MathUtils.smoothstep(s.since, 0, 3);
      if (!sorted) {
        big.position.set(Math.sin(s.t * 0.4) * 4 * narrow, 1.8 + Math.sin(s.t * 0.6) * 1.4, -170 + e * 128);
        big.rotation.set(s.t * 0.16, s.t * 0.23, 0);
      } else {
        const rest = Math.exp(-dt * 3);
        big.rotation.set(big.rotation.x * rest, (big.rotation.y % (Math.PI * 2)) * rest, 0);
        big.position.x *= rest;
        big.position.y = damp(big.position.y, 0.6, 3, dt);
        if (s.since > 2.6) big.position.z += dt * 46;
        if (!s.passed && big.position.z > 4) {
          s.passed = true;
          onNoise("sorted");
          onEvent({ type: "through" });
        }
      }
      s.knots.forEach((n, i) => {
        const o = knots.current[i]!;
        o.visible = n.on;
        if (!n.on) return;
        const a = s.t * 0.7 + (i * Math.PI) / 2;
        n.at.set(Math.cos(a) * 5.6 * (0.55 + 0.45 * narrow), Math.sin(a) * 4.4, 4.5).add(big.position);
        o.position.copy(n.at);
        n.hurt = damp(n.hurt, 0, 9, dt);
        o.scale.setScalar(1 + 0.1 * Math.sin(s.t * 6 + i) + n.hurt * 0.5);
        kit.knotSkins[i].color.setRGB(2.2, 0.9 + n.hurt * 1.4, 0.35 + n.hurt * 1.5);
      });
    }

    // Lock on to whatever is nearest the sight.
    const list = s.phase === "wave" ? s.foes : s.phase === "boss" ? s.knots : [];
    let best = -1, near = c.auto ? 0.5 : 0.34;
    list.forEach((f, i) => {
      if (!f.on || f.wait > 0 || f.at.z > -24) return;
      s.v.copy(f.at).project(camera);
      const d = Math.hypot((s.v.x - s.ax) * Math.min(wide, 1.6), s.v.y - s.ay) - (i === s.locked ? 0.08 : 0);
      if (d < near) ((near = d), (best = i));
    });
    if (best !== s.locked) ((s.locked = best), (s.hold = 0));
    const before = s.hold;
    s.hold += dt;
    const on = best >= 0 && s.hold > 0.22;
    if (on && before <= 0.22) onNoise("lock");
    if (c.reticle.current) {
      c.reticle.current.style.transform = `translate(${((s.ax + 1) / 2) * size.width}px, ${((1 - s.ay) / 2) * size.height}px)`;
      c.reticle.current.style.opacity = s.phase === "wave" || s.phase === "boss" ? "1" : "0";
    }
    if (c.lock.current) {
      const style = c.lock.current.style;
      style.opacity = best >= 0 ? "1" : "0";
      if (best >= 0) {
        s.v.copy(list[best].at).project(camera);
        style.transform = `translate(${((s.v.x + 1) / 2) * size.width}px, ${((1 - s.v.y) / 2) * size.height}px) scale(${on ? 1 : 1.7})`;
        style.setProperty("--hp", String(list[best].hp / list[best].full));
      }
    }

    // Fire.
    s.cool -= dt;
    if ((c.fire || (c.auto && on)) && s.cool <= 0 && list.length) {
      const b = s.bolts.find((x) => x.life <= 0);
      if (b) {
        s.cool = 0.13;
        s.side *= -1;
        b.at.set(s.side * 1.5, -0.1, -1.4).applyMatrix4(jet.matrixWorld);
        b.to = on ? list[best] : null;
        s.v.set(s.ax, s.ay, 0.5).unproject(camera).sub(camera.position).normalize();
        b.go.copy(camera.position).addScaledVector(s.v, 62).sub(b.at).normalize();
        b.life = 1.1;
        onNoise("fire");
      }
    }
    const spark = (at: THREE.Vector3, n: number, force: number, hot: boolean) => {
      const pos = kit.spark.attributes.position as THREE.BufferAttribute;
      for (let i = 0; i < n; i++) {
        const j = (s.nextSpark = (s.nextSpark + 1) % SPARKS), q = s.sparks[j];
        q.go.randomDirection().multiplyScalar(force * (0.3 + Math.random()));
        q.go.z += force * 0.5;
        q.full = q.life = 0.35 + Math.random() * (hot ? 1 : 0.3);
        pos.setXYZ(j, at.x, at.y, at.z);
      }
    };
    s.bolts.forEach((b, i) => {
      if (b.life > 0) {
        b.life -= dt;
        if (b.to?.on) b.go.copy(b.to.at).sub(b.at).normalize();
        b.at.addScaledVector(b.go, 130 * dt);
        const hit = list.findIndex((f) => f.on && f.wait <= 0 && f.at.distanceTo(b.at) < (s.phase === "boss" ? 2 : 2.6));
        if (hit >= 0) {
          const f = list[hit];
          b.life = 0;
          f.hp--;
          f.hurt = 1;
          spark(b.at, 7, 9, false);
          if (f.hp <= 0) {
            f.on = false;
            spark(f.at, 90, 22, true);
            flash.current!.position.copy(f.at);
            kit.flash.opacity = 1;
            s.shake = 0.28;
            onNoise("boom");
            if (s.phase === "wave") onEvent({ type: "down", slot: hit });
            else onEvent({ type: "knot", left: s.knots.filter((n) => n.on).length });
            f.at.copy(FAR);
          }
        }
      }
      s.q.setFromUnitVectors(s.ahead, b.go);
      bolts.current!.setMatrixAt(i, s.m.compose(b.at, s.q, b.life > 0 ? s.one : s.none));
    });
    bolts.current!.instanceMatrix.needsUpdate = true;
    const fl = flash.current!;
    kit.flash.opacity = damp(kit.flash.opacity, 0, 7, dt);
    fl.visible = kit.flash.opacity > 0.01;
    fl.scale.setScalar(2 + (1 - kit.flash.opacity) * 9);

    // They shoot back, slowly enough to dodge.
    s.safe -= dt;
    s.shoot -= dt;
    if (s.shoot <= 0 && list.length && s.since > 5) {
      s.shoot = s.phase === "boss" ? 1.5 : 2.3;
      const from = list.filter((f) => f.on && f.wait <= 0 && f.at.z < -30);
      const o = s.orbs.find((x) => x.life <= 0);
      if (from.length && o) {
        o.at.copy(from[Math.floor(Math.random() * from.length)].at);
        o.go.set(s.x, s.y, 0).sub(o.at).normalize().multiplyScalar(27);
        o.life = 4;
      }
    }
    s.orbs.forEach((o, i) => {
      if (o.life > 0) {
        o.life -= dt;
        o.at.addScaledVector(o.go, dt);
        if (!list.length || o.at.z > 9) o.life = 0;
        else if (s.safe <= 0 && Math.abs(o.at.z) < 1.6 && Math.hypot(o.at.x - s.x, (o.at.y - s.y) * 1.4) < 1.35) {
          o.life = 0;
          s.safe = 1.4;
          s.shake = 0.6;
          s.shield--;
          kit.mine.uniforms.uHurt.value = 1;
          spark(o.at, 26, 8, false);
          onNoise("hit");
          onEvent({ type: "hit", shield: s.shield });
          if (s.shield <= 0) s.shield = 5;
        }
      }
      s.v.setScalar(1 + 0.2 * Math.sin(s.t * 18 + i));
      orbs.current!.setMatrixAt(i, s.m.compose(o.at, s.q.identity(), o.life > 0 ? s.v : s.none));
    });
    orbs.current!.instanceMatrix.needsUpdate = true;

    const pos = kit.spark.attributes.position as THREE.BufferAttribute, col = kit.spark.attributes.color as THREE.BufferAttribute;
    s.sparks.forEach((q, i) => {
      if (q.life <= 0) return;
      q.life -= dt;
      q.go.multiplyScalar(1 - dt * 1.6);
      pos.setXYZ(i, pos.getX(i) + q.go.x * dt, pos.getY(i) + (q.go.y - 2) * dt, q.life > 0 ? pos.getZ(i) + q.go.z * dt : 999);
      const a = Math.max(q.life / q.full, 0);
      col.setXYZ(i, 1.6 * a, 0.75 * a * a, 0.3 * a * a * a);
    });
    pos.needsUpdate = col.needsUpdate = true;

    // Streaks of air, longer the faster you go.
    const line = kit.streak.attributes.position as THREE.BufferAttribute, long = s.speed * 0.045;
    s.streaks.forEach((p, i) => {
      p.z += s.speed * 1.15 * dt;
      if (p.z > 12) p.z -= 140;
      line.setXYZ(i * 2, p.x + s.cx, p.y + s.cy, p.z);
      line.setXYZ(i * 2 + 1, p.x + s.cx, p.y + s.cy, p.z - long);
    });
    line.needsUpdate = true;
    kit.streakSkin.opacity = flying ? 0.24 + rush * 0.4 : 0.1;
  });

  return (
    <>
      <mesh geometry={kit.dome} material={kit.sky} frustumCulled={false} renderOrder={-1} />
      <group ref={me}>
        <mesh geometry={kit.jet} material={kit.mine} />
        <mesh ref={flame} geometry={kit.flame} material={kit.burn} />
      </group>
      {kit.foes.map((m, i) => (
        <group key={i} ref={(o) => void (foes.current[i] = o)} scale={1.15}>
          <mesh geometry={kit.jet} material={m} />
          <mesh geometry={kit.flame} material={kit.burnFoe} position-z={3.2} scale-z={2.2} />
        </group>
      ))}
      <group ref={boss}>
        <mesh geometry={kit.mess} material={kit.messSkin} frustumCulled={false} />
      </group>
      {kit.knotSkins.map((m, i) => (
        <mesh key={i} ref={(o) => void (knots.current[i] = o)} geometry={kit.knot} material={m} visible={false} />
      ))}
      <instancedMesh ref={bolts} args={[kit.bolt, kit.boltSkin, BOLTS]} frustumCulled={false} />
      <instancedMesh ref={orbs} args={[kit.orb, kit.orbSkin, ORBS]} frustumCulled={false} />
      <points geometry={kit.spark} material={kit.sparkSkin} frustumCulled={false} />
      <lineSegments geometry={kit.streak} material={kit.streakSkin} frustumCulled={false} />
      <mesh ref={flash} geometry={kit.orb} material={kit.flash} />
    </>
  );
}

export default function FlyScene({ controls, live, onEvent, onNoise, onLive, onLost }: { controls: RefObject<Controls>; live: boolean; onEvent: (e: FlyEvent) => void; onNoise: (n: Noise | number) => void; onLive: () => void; onLost: () => void }) {
  const level = decidePerfLevel();
  const [warm, setWarm] = useState(false);
  const onWarm = useCallback(() => (setWarm(true), onLive()), [onLive]);
  return (
    <Canvas
      dpr={[1, level === "high" ? 1.5 : level === "medium" ? 1.25 : 1]}
      frameloop={live && warm ? "always" : "never"}
      camera={{ fov: 50, near: 0.1, far: 500, position: [6, 1.6, 6] }}
      gl={{ antialias: !perf.software, powerPreference: "high-performance" }}
      onCreated={(s) => {
        quietGL(s);
        s.gl.domElement.addEventListener("webglcontextlost", onLost);
      }}
    >
      <Flight controls={controls} onEvent={onEvent} onNoise={onNoise} />
      <Pace />
      <Warm onWarm={onWarm} />
    </Canvas>
  );
}
