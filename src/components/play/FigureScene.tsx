"use client";

import { Canvas, useFrame, useThree } from "@react-three/fiber";
import { useCallback, useEffect, useMemo, useRef, useState, type RefObject } from "react";
import * as THREE from "three";
import { quietGL } from "@/lib/gl";
import { decidePerfLevel } from "@/lib/perf";
import { figure, figureMaterial, padMaterial, TURN } from "./figure";
import { Pace, Warm } from "./parts";

/** Loads the shape and its colours into a material; the scene places the meshes. */
export function useFigure() {
  const gl = useThree((s) => s.gl);
  const body = useMemo(() => figureMaterial(), []);
  const pad = useMemo(() => padMaterial(), []);
  const [geometry, setGeometry] = useState<THREE.BufferGeometry | null>(null);
  useEffect(() => {
    let live = true;
    let drop = () => {};
    figure(gl).then(
      (f) => {
        drop = () => [f.geometry, f.art, f.mask].forEach((x) => x.dispose());
        if (!live) return drop();
        body.uniforms.uArt.value = f.art;
        body.uniforms.uMask.value = f.mask;
        body.uniforms.uHas.value = 1;
        setGeometry(f.geometry);
      },
      () => null,
    );
    return () => {
      live = false;
      drop();
    };
  }, [gl, body]);
  useEffect(() => () => (body.dispose(), pad.dispose()), [body, pad]);
  return { body, pad, geometry };
}

function Man({ host, onReady }: { host: RefObject<HTMLElement | null>; onReady: () => void }) {
  const { body, pad, geometry } = useFigure();
  const group = useRef<THREE.Group>(null);
  const s = useRef({ t: 0, frames: 0, x: 0, y: 0, tx: 0, ty: 0, held: false, lx: 0, moved: 0, turn: 0, shut: false });

  // He watches the pointer anywhere on the page; dragging him turns him, a click
  // shuts his visor or opens it.
  useEffect(() => {
    const el = host.current!;
    const move = (e: PointerEvent) => {
      const b = el.getBoundingClientRect();
      const q = s.current;
      q.tx = THREE.MathUtils.clamp((e.clientX - b.left - b.width / 2) / innerWidth, -0.5, 0.5) * 2;
      q.ty = THREE.MathUtils.clamp((e.clientY - b.top - b.height * 0.2) / innerHeight, -0.5, 0.5) * 2;
      if (q.held) {
        q.turn = THREE.MathUtils.clamp(q.turn + (e.clientX - q.lx) * 0.004, -TURN, TURN);
        q.moved += Math.abs(e.clientX - q.lx);
        q.lx = e.clientX;
      }
    };
    const down = (e: PointerEvent) => void Object.assign(s.current, { held: true, moved: 0, lx: e.clientX });
    const up = () => {
      const q = s.current;
      if (q.held && q.moved < 5) q.shut = !q.shut;
      q.held = false;
    };
    const off = () => void (s.current.held = false);
    el.addEventListener("pointerdown", down);
    addEventListener("pointermove", move);
    addEventListener("pointerup", up);
    addEventListener("pointercancel", off);
    return () => {
      el.removeEventListener("pointerdown", down);
          removeEventListener("pointermove", move);
      removeEventListener("pointerup", up);
      removeEventListener("pointercancel", off);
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
    // Left alone, he comes back to face the front.
    if (!q.held) q.turn -= q.turn * k(1.6);
    const u = body.uniforms;
    u.uTime.value = pad.uniforms.uTime.value = q.t;
    // He arrives with his visor down, then shows his face.
    u.uVisor.value = THREE.MathUtils.clamp(u.uVisor.value + (q.shut || q.t < 0.9 ? dt : -dt) * 0.95, 0, 1);
    (u.uLook.value as THREE.Vector2).set(q.x * 0.2, q.y * 0.1);
    group.current!.rotation.y = THREE.MathUtils.clamp(q.x * 0.16 + q.turn, -TURN, TURN);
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

export default function FigureScene({ live, onLive, onLost, host }: { live: boolean; onLive: () => void; onLost: () => void; host: RefObject<HTMLElement | null> }) {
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
      <Man host={host} onReady={onLive} />
      <Pace />
      <Warm onWarm={onWarm} />
    </Canvas>
  );
}
