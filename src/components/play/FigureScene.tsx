"use client";

import { Canvas, useFrame, useThree } from "@react-three/fiber";
import { useCallback, useEffect, useMemo, useRef, useState, type RefObject } from "react";
import * as THREE from "three";
import { quietGL } from "@/lib/gl";
import { decidePerfLevel } from "@/lib/perf";
import { figureGeometry, figureMaterial, padMaterial } from "./figure";
import { Pace, Warm } from "./parts";

/** Loads the sculpt and his face into a material; the scene places the meshes. */
export function useFigure() {
  const gl = useThree((s) => s.gl);
  const body = useMemo(() => figureMaterial(), []);
  const pad = useMemo(() => padMaterial(), []);
  const [geometry, setGeometry] = useState<THREE.BufferGeometry | null>(null);
  useEffect(() => {
    let live = true;
    let face: THREE.Texture | null = null;
    let shape: THREE.BufferGeometry | null = null;
    Promise.all([figureGeometry(), new THREE.TextureLoader().loadAsync("/rings/ali-astronaut.webp")]).then(
      ([g, t]) => {
        if (!live) return void (g.dispose(), t.dispose());
        t.colorSpace = THREE.SRGBColorSpace;
        t.anisotropy = 4;
        gl.initTexture(t);
        body.uniforms.uFace.value = face = t;
        body.uniforms.uHas.value = 1;
        setGeometry((shape = g));
      },
      () => null,
    );
    return () => {
      live = false;
      face?.dispose();
      shape?.dispose();
    };
  }, [gl, body]);
  useEffect(() => () => (body.dispose(), pad.dispose()), [body, pad]);
  return { body, pad, geometry };
}

function Man({ host, wave, onReady }: { host: RefObject<HTMLElement | null>; wave: boolean; onReady: () => void }) {
  const { body, pad, geometry } = useFigure();
  const group = useRef<THREE.Group>(null);
  const s = useRef({ t: 0, frames: 0, x: 0, y: 0, tx: 0, ty: 0, over: false, held: false, lx: 0, turn: 0, v: 0 });

  // He watches the pointer anywhere on the page; dragging him turns him round.
  useEffect(() => {
    const el = host.current!;
    const move = (e: PointerEvent) => {
      const b = el.getBoundingClientRect();
      const q = s.current;
      q.tx = THREE.MathUtils.clamp((e.clientX - b.left - b.width / 2) / innerWidth, -0.5, 0.5) * 2;
      q.ty = THREE.MathUtils.clamp((e.clientY - b.top - b.height * 0.2) / innerHeight, -0.5, 0.5) * 2;
      if (q.held) {
        q.v = (e.clientX - q.lx) * 0.01;
        q.turn += q.v;
        q.lx = e.clientX;
      }
    };
    const down = (e: PointerEvent) => void Object.assign(s.current, { held: true, lx: e.clientX });
    const up = () => void (s.current.held = false);
    const enter = () => void (s.current.over = true);
    const leave = () => void (s.current.over = false);
    el.addEventListener("pointerdown", down);
    el.addEventListener("pointerenter", enter);
    el.addEventListener("pointerleave", leave);
    addEventListener("pointermove", move);
    addEventListener("pointerup", up);
    addEventListener("pointercancel", up);
    return () => {
      el.removeEventListener("pointerdown", down);
      el.removeEventListener("pointerenter", enter);
      el.removeEventListener("pointerleave", leave);
      removeEventListener("pointermove", move);
      removeEventListener("pointerup", up);
      removeEventListener("pointercancel", up);
    };
  }, [host]);

  useFrame((_, delta) => {
    if (!geometry) return;
    const q = s.current;
    const dt = Math.min(delta, 1 / 24);
    const k = (rate: number) => 1 - Math.exp(-dt * rate);
    q.t += dt;
    q.x += (q.tx - q.x) * k(4);
    q.y += (q.ty - q.y) * k(4);
    if (!q.held) {
      q.turn += q.v;
      q.v *= Math.exp(-dt * 3);
      // Left alone, he comes back to face the front.
      q.turn -= Math.atan2(Math.sin(q.turn), Math.cos(q.turn)) * k(0.9);
    }
    const u = body.uniforms;
    u.uTime.value = pad.uniforms.uTime.value = q.t;
    const hi = wave && ((q.t > 0.7 && q.t < 4.2) || q.over);
    u.uWave.value += ((hi && !q.held ? 1 : 0) - u.uWave.value) * k(5);
    u.uLift.value += ((q.t > 0.5 ? 1 : 0) - u.uLift.value) * k(3);
    (u.uLook.value as THREE.Vector2).set(q.x * 0.6, q.y * 0.3);
    group.current!.rotation.y = -0.2 + q.x * 0.22 + q.turn;
    if (++q.frames === 2) onReady();
  });

  return (
    <>
      <group ref={group}>{geometry ? <mesh geometry={geometry} material={body} /> : null}</group>
      <mesh material={pad} rotation-x={-Math.PI / 2} position-y={-4.19}>
        <circleGeometry args={[1.25, 64]} />
      </mesh>
      {/* Lets the body shader compile before the sculpt arrives. */}
      {geometry ? null : (
        <mesh material={body} scale={0.0001}>
          <planeGeometry />
        </mesh>
      )}
    </>
  );
}

export default function FigureScene({ live, onLive, onLost, host, wave }: { live: boolean; onLive: () => void; onLost: () => void; host: RefObject<HTMLElement | null>; wave: boolean }) {
  const [warm, setWarm] = useState(false);
  const onWarm = useCallback(() => setWarm(true), []);
  return (
    <Canvas
      flat
      camera={{ fov: 24, near: 1, far: 30, position: [0, -1.3, 11.4], rotation: [-0.075, 0, 0] }}
      dpr={[1, decidePerfLevel() === "low" ? 1.25 : 1.75]}
      frameloop={warm && live ? "always" : "never"}
      onCreated={(s) => {
        quietGL(s);
        s.gl.domElement.addEventListener("webglcontextlost", onLost);
      }}
      style={{ touchAction: "pan-y" }}
    >
      <Man host={host} wave={wave} onReady={onLive} />
      <Pace />
      <Warm onWarm={onWarm} />
    </Canvas>
  );
}
