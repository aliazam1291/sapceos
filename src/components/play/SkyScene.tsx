"use client";

import { Canvas, useFrame, useThree } from "@react-three/fiber";
import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import * as THREE from "three";
import { flameGeometry, flameMaterial, jetGeometry, jetMaterial } from "@/components/fly/jet";
import { messGeometry, messMaterial, skyMaterial } from "@/components/fly/sky";
import { quietGL } from "@/lib/gl";
import { decidePerfLevel, perf } from "@/lib/perf";
import { Pace, Warm } from "./parts";

const { damp, clamp, smoothstep } = THREE.MathUtils;
type Props = { stop: number; sorted: boolean; onSort: () => void; onThrough: () => void };

/** One tangle hangs ahead of the jet. Sorted, it pulls straight into a ring and the jet goes through. */
function World({ stop, sorted, onSort, onThrough, onReady }: Props & { onReady: () => void }) {
  const size = useThree((s) => s.size), stage = useThree((s) => s.gl.domElement);
  const kit = useMemo(
    () => ({
      jet: jetGeometry(),
      flame: flameGeometry(),
      paint: jetMaterial("#8b919a", "#0b49d9"),
      burn: flameMaterial("#6a6cff"),
      dome: new THREE.SphereGeometry(10, 48, 32),
      sky: skyMaterial(perf.level === "high" ? 20 : 14),
      mess: messGeometry(),
      messSkin: messMaterial(),
      hit: new THREE.SphereGeometry(7.5, 12, 8),
      hitSkin: new THREE.MeshBasicMaterial({ colorWrite: false, depthWrite: false }),
    }),
    [],
  );
  // The jet's shape is shared with the game.
  useEffect(() => () => Object.values(kit).forEach((x) => x !== kit.jet && x.dispose()), [kit]);
  const jet = useRef<THREE.Group>(null), flame = useRef<THREE.Mesh>(null), knot = useRef<THREE.Group>(null);
  const g = useRef({ t: 0, frames: 0, stop: -1, sorted: false, since: 0, way: 0, speed: 40, x: 0, y: 0, vx: 0, vy: 0, past: false, look: new THREE.Vector3(0, 1, -20) });

  useFrame((state, raw) => {
    const s = g.current, dt = Math.min(raw, 0.05), cam = state.camera as THREE.PerspectiveCamera;
    s.t += dt;
    s.since += dt;
    if (stop !== s.stop || sorted !== s.sorted) {
      if (stop !== s.stop || !sorted) kit.messSkin.uniforms.uSorted.value = 0;
      Object.assign(s, { stop, sorted, since: 0, past: false });
    }
    const wide = size.width / size.height, tall = wide < 0.8;
    const rush = s.sorted && s.since > 1.3 && s.since < 3.6 ? 1 : 0;
    // The jet leans after the pointer, and holds the middle for the ring.
    const free = s.sorted && s.since < 3.4 ? 0 : 1;
    s.vx += ((state.pointer.x * 4.2 * Math.min(1, wide) * free - s.x) * 16 - s.vx * 7) * dt;
    s.vy += ((state.pointer.y * 1.9 * free - s.y) * 16 - s.vy * 7) * dt;
    s.x += s.vx * dt;
    s.y += s.vy * dt;
    s.speed = damp(s.speed, rush ? 190 : 52, 2, dt);
    s.way += s.speed * dt;
    jet.current!.position.set(s.x, s.y + Math.sin(s.t * 1.3) * 0.09, 0);
    jet.current!.rotation.set(clamp(s.vy * 0.04, -0.35, 0.35), clamp(-s.vx * 0.025, -0.3, 0.3), clamp(-s.vx * 0.08, -1, 1) + Math.sin(s.t * 0.9) * 0.04, "YXZ");
    flame.current!.scale.set(1, 1, 1.9 + rush * 2.4 + Math.sin(s.t * 40) * 0.1);

    // Behind and to its left, so the jet is seen clear of the words; square behind it for the ring.
    const side = 1 - smoothstep(s.sorted && s.since < 3.6 ? s.since : 0, 0.2, 1.5);
    const near = tall ? 15 : 11.5;
    cam.position.x = damp(cam.position.x, s.x * 0.6 + (tall ? 1.6 : -5.2) * side, 3, dt);
    cam.position.y = damp(cam.position.y, s.y * 0.6 + 2.6, 3, dt);
    cam.position.z = damp(cam.position.z, near + rush * 2, 3, dt);
    s.look.set(s.x * 0.6 + (tall ? 0 : -3.6) * side, tall ? -4.5 : 0.4, -20);
    cam.lookAt(s.look);
    const fov = (tall ? 62 : 48) + rush * 14;
    if (Math.abs(cam.fov - fov) > 0.05) {
      cam.fov = damp(cam.fov, fov, 3, dt);
      cam.updateProjectionMatrix();
    }
    cam.updateMatrixWorld();
    kit.sky.uniforms.uWay.value = s.way;
    kit.sky.uniforms.uSide.value.set(cam.position.x, cam.position.y);
    kit.burn.uniforms.uTime.value = kit.messSkin.uniforms.uTime.value = s.t;
    kit.paint.uniforms.uBurn.value = 0.6 + rush * 0.3;

    const k = knot.current!;
    k.visible = !s.past;
    if (!s.sorted) {
      const from = 1 - Math.exp(-s.since * 1.9);
      k.position.set(tall ? 0 : -3 + Math.sin(s.t * 0.4) * 1.5, 3.4 + Math.sin(s.t * 0.7) * 0.7, -190 + from * 150);
      k.rotation.set(s.t * 0.17, s.t * 0.25, 0);
    } else if (!s.past) {
      kit.messSkin.uniforms.uSorted.value = clamp(s.since / 1.3, 0, 1);
      const rest = Math.exp(-dt * 4);
      k.rotation.set((k.rotation.x % (Math.PI * 2)) * rest, (k.rotation.y % (Math.PI * 2)) * rest, 0);
      k.position.x *= rest;
      k.position.y = damp(k.position.y, 0.4, 4, dt);
      if (s.since > 1.4) k.position.z += dt * 44;
      if (k.position.z > near + 4) {
        s.past = true;
        onThrough();
      }
    }
    if (++s.frames === 2) onReady();
  });

  return (
    <>
      <mesh geometry={kit.dome} material={kit.sky} frustumCulled={false} renderOrder={-1} />
      <group ref={jet}>
        <mesh geometry={kit.jet} material={kit.paint} />
        <mesh ref={flame} geometry={kit.flame} material={kit.burn} position-z={3.2} />
      </group>
      <group ref={knot} position-z={-190}>
        <mesh geometry={kit.mess} material={kit.messSkin} frustumCulled={false} />
        <mesh
          geometry={kit.hit}
          material={kit.hitSkin}
          onClick={() => !sorted && onSort()}
          onPointerOver={() => void (stage.style.cursor = sorted ? "" : "pointer")}
          onPointerOut={() => void (stage.style.cursor = "")}
        />
      </group>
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
