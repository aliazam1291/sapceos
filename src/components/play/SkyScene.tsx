"use client";

import { Canvas, useFrame, useThree } from "@react-three/fiber";
import { useCallback, useEffect, useMemo, useRef, useState, type RefObject } from "react";
import * as THREE from "three";
import SkyDome from "@/components/fly/SkyDome";
import { flameGeometry, flameMaterial, jetGeometry, jetMaterial } from "@/components/fly/jet";
import { messGeometry, messMaterial, peakGeometry, peakMaterial, skyMaterial } from "@/components/fly/sky";
import { quietGL } from "@/lib/gl";
import { decidePerfLevel, perf } from "@/lib/perf";
import { Pace, Warm } from "./parts";

const { damp, clamp, smoothstep } = THREE.MathUtils;
type Props = { at: RefObject<number>; stops: number; onNext: () => void };

/** How far apart the rings hang. */
const GAP = 170;
/** Mountains on both sides, coming round again once passed: how far out, how tall, turned how. */
const PEAKS = [[-118, 0.95, 0.4], [150, 1.35, 2.1], [-205, 1.5, 3.9], [104, 0.8, 5.2], [-150, 1.15, 1.3], [235, 1.6, 0.2], [-96, 0.7, 2.9]];
/** Quick through the ring, slow in the middle of a stop, where the words are read. */
const pace = (u: number) => {
  const f = (u % 1) - 0.5;
  return Math.floor(u) + 0.5 + f * 0.4 + f * f * f * 2.4;
};

/** The jet stays put and the sky comes to it, as far as the reader has scrolled. */
function World({ at, stops, onNext, onReady }: Props & { onReady: () => void }) {
  const size = useThree((s) => s.size), stage = useThree((s) => s.gl.domElement);
  const kit = useMemo(
    () => ({
      jet: jetGeometry(),
      flame: flameGeometry(),
      paint: jetMaterial("#8b919a", "#0b49d9"),
      burn: flameMaterial("#6a6cff"),
      sky: skyMaterial(perf.level === "high" ? 20 : 14),
      mess: messGeometry(),
      // The ring just passed, and the tangle ahead.
      skins: [messMaterial(), messMaterial()],
      peak: peakGeometry(),
      rock: peakMaterial(),
      hit: new THREE.SphereGeometry(7.5, 12, 8),
      hitSkin: new THREE.MeshBasicMaterial({ colorWrite: false, depthWrite: false }),
    }),
    [],
  );
  // The jet's shape is shared with the game.
  useEffect(() => () => Object.values(kit).flat().forEach((x) => x !== kit.jet && x.dispose()), [kit]);
  const jet = useRef<THREE.Group>(null), flame = useRef<THREE.Mesh>(null), peaks = useRef<(THREE.Mesh | null)[]>([]), knots = useRef<(THREE.Group | null)[]>([]);
  const g = useRef({ t: 0, frames: 0, pos: 0.5, way: 0, rush: 0, x: 0, y: 0, vx: 0, vy: 0, side: 1, look: new THREE.Vector3() });

  useFrame((state, raw) => {
    const s = g.current, dt = Math.min(raw, 0.05), cam = state.camera as THREE.PerspectiveCamera;
    s.t += dt;
    const was = s.pos;
    s.pos = damp(s.pos, clamp(pace(at.current), 0.3, stops - 0.5), 4.5, dt);
    const moved = s.pos - was;
    s.rush = damp(s.rush, clamp(Math.abs(moved / dt) * 0.9, 0, 1), 4, dt);
    s.way += 42 * dt + moved * GAP;
    const wide = size.width / size.height, tall = wide < 0.8;
    // 1 beside the jet while a stop is read, 0 square behind it in the ring.
    const from = s.pos < 0.5 ? 1 : Math.abs(s.pos - Math.round(s.pos));
    s.side = damp(s.side, smoothstep(from, 0.08, 0.34), 6, dt);
    const free = s.side;
    s.vx += ((state.pointer.x * 3.4 * Math.min(1, wide) * free - s.x) * 16 - s.vx * 7) * dt;
    s.vy += ((state.pointer.y * 1.6 * free - s.y) * 16 - s.vy * 7) * dt;
    s.x += s.vx * dt;
    s.y += s.vy * dt;
    // A slow roll as it goes through.
    const spin = (1 - s.side) * Math.sin(s.pos * Math.PI * 2) * 0.55;
    jet.current!.position.set(s.x, s.y + Math.sin(s.t * 1.3) * 0.09, 0);
    jet.current!.rotation.set(clamp(s.vy * 0.04, -0.35, 0.35), clamp(-s.vx * 0.025, -0.3, 0.3), clamp(-s.vx * 0.08, -1, 1) + spin + Math.sin(s.t * 0.9) * 0.04, "YXZ");
    flame.current!.scale.set(1, 1, 1.9 + s.rush * 2.6 + Math.sin(s.t * 40) * 0.1);

    // Behind and to its left, so the jet is seen clear of the words; square behind it for the ring.
    const near = tall ? 15 : 11.5;
    cam.position.set(s.x * 0.6 + (tall ? 1.6 : -4.8) * s.side, s.y * 0.6 + 2.6, near + s.rush * 2);
    s.look.set(s.x * 0.6 + (tall ? 0 : -1.5) * s.side, tall ? -7.5 : 0.4 - s.side * 1.6, -20);
    cam.lookAt(s.look);
    cam.fov = (tall ? 62 : 48) + s.rush * 12;
    cam.updateProjectionMatrix();
    cam.updateMatrixWorld();
    kit.sky.uniforms.uWay.value = s.way;
    kit.sky.uniforms.uSide.value.set(cam.position.x, cam.position.y);
    // The last years climb out of the clouds and into space.
    const space = smoothstep(s.pos, 6.6, stops - 1.6), fall = space * space * 190;
    kit.sky.uniforms.uSpace.value = space;
    kit.rock.uniforms.uDeck.value = fall;
    PEAKS.forEach(([x, tall_, turn], i) => {
      const m = peaks.current[i]!, run = PEAKS.length * 130;
      m.visible = space < 0.7;
      m.position.set(x, -24 - fall, ((i * 130 + s.way) % run) - run + 50);
      m.scale.set(tall_, tall_ * 0.82, tall_);
      m.rotation.y = turn;
    });
    kit.burn.uniforms.uTime.value = s.t;
    kit.paint.uniforms.uBurn.value = 0.6 + s.rush * 0.3;

    for (let i = 0; i < 2; i++) {
      const k = knots.current[i]!, which = Math.floor(s.pos) + i, far = (which - s.pos) * GAP, skin = kit.skins[i].uniforms;
      k.visible = which > 0 && which < stops && -far < near + 3;
      const loose = smoothstep(far, 26, 62);
      skin.uSorted.value = 1 - loose;
      skin.uTime.value = s.t;
      k.position.set((tall ? 0 : -6) * loose, 0.4 + (3.6 + Math.sin(s.t * 0.7) * 0.7) * loose, -far);
      k.rotation.set(Math.sin(s.t * 0.17) * 2.2 * loose, Math.sin(s.t * 0.13) * 3 * loose, 0);
    }
    if (++s.frames === 2) onReady();
  });

  return (
    <>
      <SkyDome material={kit.sky} />
      {PEAKS.map((_, i) => (
        <mesh key={i} ref={(m) => void (peaks.current[i] = m)} geometry={kit.peak} material={kit.rock} />
      ))}
      <group ref={jet}>
        <mesh geometry={kit.jet} material={kit.paint} />
        <mesh ref={flame} geometry={kit.flame} material={kit.burn} position-z={3.2} />
      </group>
      {kit.skins.map((skin, i) => (
        <group key={i} ref={(k) => void (knots.current[i] = k)} position-z={-GAP * i}>
          <mesh geometry={kit.mess} material={skin} frustumCulled={false} />
          <mesh geometry={kit.hit} material={kit.hitSkin} onClick={onNext} onPointerOver={() => void (stage.style.cursor = "pointer")} onPointerOut={() => void (stage.style.cursor = "")} />
        </group>
      ))}
    </>
  );
}

export default function SkyScene({ live, onLive, onLost, ...world }: Props & { live: boolean; onLive: () => void; onLost: () => void }) {
  const level = decidePerfLevel();
  const [warm, setWarm] = useState(false);
  const onWarm = useCallback(() => setWarm(true), []);
  return (
    <Canvas
      flat
      camera={{ fov: 48, near: 0.1, far: 500, position: [-5.2, 2.6, 11.5] }}
      dpr={[1, level === "high" ? 1.5 : level === "medium" ? 1.25 : 1]}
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
