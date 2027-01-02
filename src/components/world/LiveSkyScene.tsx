"use client";

import { Canvas, useFrame, useThree } from "@react-three/fiber";
import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import * as THREE from "three";
import SkyDome from "@/components/fly/SkyDome";
import { flameGeometry, flameMaterial, jetGeometry, jetMaterial } from "@/components/fly/jet";
import { skyMaterial } from "@/components/fly/sky";
import { Pace, Warm } from "@/components/play/parts";
import { skies, type Sky } from "@/content/skies";
import Mountains, { type Lean } from "./Mountains";
import { quietGL } from "@/lib/gl";
import { decidePerfLevel, perf } from "@/lib/perf";
import { allSeen, PAINT } from "@/lib/seen";

const { damp, clamp } = THREE.MathUtils;
const AWAY = 21;

/** The jet chases the pointer across the sky, and rolls when the page is pressed. */
function World({ sky, onReady }: { sky: Sky; onReady: () => void }) {
  const place = skies[sky];
  const { size, gl } = useThree();
  const kit = useMemo(
    () => ({
      jet: jetGeometry(),
      flame: flameGeometry(),
      paint: jetMaterial(allSeen() ? PAINT.gold : PAINT.usual, "#0b49d9"),
      burn: flameMaterial("#6a6cff"),
      sky: skyMaterial(perf.level === "high" ? 20 : 12),
    }),
    [],
  );
  useEffect(() => () => Object.values(kit).forEach((x) => x !== kit.jet && x.dispose()), [kit]);
  const jet = useRef<THREE.Group>(null), flame = useRef<THREE.Mesh>(null), rig = useRef<THREE.Group>(null), lean = useRef<Lean>({ x: 0, y: 0 });
  const g = useRef({ t: 0, frames: 0, way: place.way, x: 14, y: 5, vx: -6, vy: 0, rush: 1, roll: 0, turn: 0, px: NaN, py: 0, moved: -99, tx: 0, ty: 0 });

  useEffect(() => {
    const head = gl.domElement.closest("[data-sky-head]") as HTMLElement | null;
    if (!head) return;
    const s = g.current;
    const move = (e: PointerEvent) => {
      const b = head.getBoundingClientRect();
      s.px = ((e.clientX - b.left) / b.width) * 2 - 1;
      s.py = 1 - ((e.clientY - b.top) / b.height) * 2;
      s.moved = s.t;
    };
    const press = (e: PointerEvent) => {
      if ((e.target as Element).closest("a, button, input")) return;
      move(e);
      s.roll += Math.PI * 2 * (s.px > 0 ? -1 : 1);
      s.rush = 1;
    };
    head.addEventListener("pointermove", move);
    head.addEventListener("pointerdown", press);
    return () => {
      head.removeEventListener("pointermove", move);
      head.removeEventListener("pointerdown", press);
    };
  }, [gl]);

  useFrame((state, raw) => {
    const s = g.current, dt = Math.min(raw, 0.05), cam = state.camera as THREE.PerspectiveCamera, wide = size.width / size.height, tall = wide < 1;
    s.t += dt;
    s.rush = damp(s.rush, 0, 1.3, dt);
    s.way += (16 + s.rush * 130) * dt;
    const high = Math.tan(THREE.MathUtils.degToRad(place.fov + s.rush * 9) / 2) * AWAY, span = high * wide;
    // Left alone it wanders in the open sky on the right.
    const mine = !Number.isNaN(s.px) && s.t - s.moved < 4;
    const wantX = mine ? s.px * span * 0.86 : (tall ? 0.25 : 0.5) * span + Math.sin(s.t * 0.37) * span * 0.16;
    const wantY = mine ? s.py * high * 0.8 : high * (tall ? 0.34 : 0.3) + Math.sin(s.t * 0.53) * high * 0.12;
    s.vx += ((wantX - s.x) * 5 - s.vx * 3.6) * dt;
    s.vy += ((wantY - s.y) * 5 - s.vy * 3.6) * dt;
    s.x += s.vx * dt;
    s.y += s.vy * dt;
    s.turn = damp(s.turn, s.roll, 3.4, dt);
    // The view leans a little with it.
    s.tx = damp(s.tx, clamp(s.x / span, -1, 1), 2, dt);
    s.ty = damp(s.ty, clamp(s.y / high, -1, 1), 2, dt);
    cam.position.set(0, 2.6, 0);
    lean.current = { x: -s.tx * 0.05, y: s.ty * 0.02 };
    cam.rotation.set(place.pitch + lean.current.y, place.yaw + lean.current.x, 0, "YXZ");
    cam.fov = place.fov + s.rush * 9;
    cam.updateProjectionMatrix();
    cam.updateMatrixWorld();
    rig.current!.position.copy(cam.position);
    rig.current!.quaternion.copy(cam.quaternion);
    const small = tall ? 0.42 : 0.62;
    jet.current!.position.set(s.x, s.y, -AWAY);
    jet.current!.scale.setScalar(small);
    jet.current!.rotation.set(clamp(s.vy * 0.07, -0.5, 0.5) + 0.16, clamp(-s.vx * 0.07, -1.1, 1.1), clamp(-s.vx * 0.09, -1.15, 1.15) + s.turn, "YXZ");
    flame.current!.scale.set(1, 1, 1.7 + Math.min(2, Math.hypot(s.vx, s.vy) * 0.16) + s.rush * 2.4 + Math.sin(s.t * 40) * 0.1);
    kit.sky.uniforms.uWay.value = s.way;
    kit.sky.uniforms.uSide.value.set(0, 2.6);
    kit.sky.uniforms.uSpace.value = place.space;
    kit.burn.uniforms.uTime.value = s.t;
    kit.paint.uniforms.uBurn.value = 0.6 + s.rush * 0.4;
    if (++s.frames === 2) onReady();
  });

  return (
    <>
      <SkyDome material={kit.sky} />
      {place.peaks ? <Mountains sky={place} lean={lean} /> : null}
      <group ref={rig}>
        <group ref={jet}>
          <mesh geometry={kit.jet} material={kit.paint} />
          <mesh ref={flame} renderOrder={1} geometry={kit.flame} material={kit.burn} position-z={3.2} />
        </group>
      </group>
    </>
  );
}

export default function LiveSkyScene({ sky, live, onLive, onLost }: { sky: Sky; live: boolean; onLive: () => void; onLost: () => void }) {
  const level = decidePerfLevel();
  const [warm, setWarm] = useState(false);
  const onWarm = useCallback(() => setWarm(true), []);
  return (
    <Canvas
      flat
      camera={{ fov: skies[sky].fov, near: 0.1, far: 1200, position: [0, 2.6, 0], rotation: [0, skies[sky].yaw, 0] }}
      dpr={level === "high" ? [1, 1.5] : 1}
      frameloop={warm && live ? "always" : "never"}
      onCreated={(s) => {
        quietGL(s);
        s.gl.domElement.addEventListener("webglcontextlost", onLost);
      }}
      style={{ position: "absolute", inset: 0, touchAction: "pan-y" }}
    >
      <World sky={sky} onReady={onLive} />
      <Pace />
      <Warm onWarm={onWarm} />
    </Canvas>
  );
}
