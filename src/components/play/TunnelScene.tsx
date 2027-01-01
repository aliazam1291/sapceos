"use client";

import { useTexture } from "@react-three/drei";
import { Canvas, useFrame } from "@react-three/fiber";
import { Suspense, useCallback, useMemo, useRef, useState, type RefObject } from "react";
import * as THREE from "three";
import { gallery } from "@/content/gallery";
import { quietGL } from "@/lib/gl";
import { decidePerfLevel } from "@/lib/perf";
import { Pace, Warm } from "./parts";

const GAP = 3.4;
const DEPTH = gallery.length * GAP;

function Flight({ host, onPiece, onReady }: { host: RefObject<HTMLElement | null>; onPiece: (i: number) => void; onReady: () => void }) {
  const maps = useTexture(gallery.map((g) => g.texture)) as THREE.Texture[];
  const plates = useRef<(THREE.Mesh | null)[]>([]);
  const rings = useRef<THREE.Group>(null);
  const st = useRef({ z: 0, hover: -1, piece: -1, frames: 0, moved: 0 });
  useMemo(() => maps.forEach((m) => void ((m.colorSpace = THREE.SRGBColorSpace), (m.anisotropy = 4))), [maps]);
  const ring = useMemo(() => new THREE.TorusGeometry(4.6, 0.012, 6, 96), []);

  useFrame((state, delta) => {
    const dt = Math.min(delta, 1 / 30);
    const r = host.current!.getBoundingClientRect();
    const p = Math.min(1, Math.max(-0.1, -r.top / Math.max(1, r.height - innerHeight)));
    const s = st.current;
    const before = s.z;
    s.z += (p * (DEPTH + 1) - s.z) * (1 - Math.exp(-dt * 6));
    const speed = Math.abs(s.z - before) / dt;
    const cam = state.camera as THREE.PerspectiveCamera;
    const wide = state.size.width > state.size.height;
    cam.position.set(Math.sin(s.z * 0.18) * 0.35 + state.pointer.x * 0.5, Math.cos(s.z * 0.15) * 0.25 + state.pointer.y * 0.3, 5 - s.z);
    cam.rotation.set(state.pointer.y * 0.06, -state.pointer.x * 0.09, Math.sin(s.z * 0.12) * 0.08);
    cam.fov += ((wide ? 52 : 68) + Math.min(16, speed * 0.9) - cam.fov) * (1 - Math.exp(-dt * 5));
    cam.updateProjectionMatrix();

    plates.current.forEach((m, i) => {
      if (!m) return;
      const ahead = cam.position.z + i * GAP;
      const a = i * 2.3 + s.z * 0.05;
      const over = s.hover === i ? 1 : 0;
      m.position.x += (Math.cos(a) * (wide ? 2.6 : 0.9) * (1 - over * 0.35) - m.position.x) * (1 - Math.exp(-dt * 8));
      m.position.y += (Math.sin(a) * (wide ? 1.25 : 1.75) * (1 - over * 0.35) - m.position.y) * (1 - Math.exp(-dt * 8));
      m.rotation.set(0, -m.position.x * 0.13 * (1 - over), Math.cos(a) * 0.05 * (1 - over));
      const scale = m.scale.y + ((wide ? 1 : 0.68) * (1 + over * 0.16) - m.scale.y) * (1 - Math.exp(-dt * 8));
      m.scale.setScalar(scale);
      const mat = m.material as THREE.MeshBasicMaterial;
      mat.opacity = Math.min(1, Math.max(0, (ahead - 1.5) / 0.7)) * Math.min(1, Math.max(0, (17 - ahead) / 9));
      m.visible = mat.opacity > 0.01;
    });
    rings.current!.children.forEach((c, i) => c.rotation.set(0, 0, i));
    const piece = Math.min(gallery.length - 1, Math.max(0, Math.ceil((s.z - 2.6) / GAP)));
    if (piece !== s.piece) onPiece((s.piece = piece));
    if (++s.frames === 3) onReady();
  });

  return (
    <>
      <group ref={rings}>
        {gallery.map((g, i) => (
          <mesh key={g.title} geometry={ring} position-z={-i * GAP + 1.2}>
            <meshBasicMaterial color={i % 3 ? "#2a3152" : "#2f4dff"} />
          </mesh>
        ))}
      </group>
      {gallery.map((g, i) => {
        const img = maps[i].image as { width: number; height: number };
        return (
          <mesh
            key={g.title}
            ref={(m) => {
              plates.current[i] = m;
            }}
            position={[0, 0, -i * GAP]}
            onPointerOver={(e) => {
              e.stopPropagation();
              st.current.hover = i;
              document.body.style.cursor = g.href ? "pointer" : "";
            }}
            onPointerOut={() => {
              st.current.hover = -1;
              document.body.style.cursor = "";
            }}
            onClick={(e) => {
              e.stopPropagation();
              if (e.delta < 8 && g.href) window.open(g.href, "_blank", "noopener");
            }}
          >
            <planeGeometry args={[2.9, (2.9 * img.height) / img.width]} />
            <meshBasicMaterial map={maps[i]} transparent toneMapped={false} />
          </mesh>
        );
      })}
    </>
  );
}

export default function TunnelScene({ host, live, onPiece, onReady, onLost }: { host: RefObject<HTMLElement | null>; live: boolean; onPiece: (i: number) => void; onReady: () => void; onLost: () => void }) {
  const [warm, setWarm] = useState(false);
  const onWarm = useCallback(() => setWarm(true), []);
  return (
    <Canvas
      camera={{ fov: 52, position: [0, 0, 5], near: 0.1, far: 30 }}
      dpr={[1, decidePerfLevel() === "low" ? 1.25 : 1.75]}
      frameloop={warm && live ? "always" : "never"}
      onCreated={(s) => {
        quietGL(s);
        s.gl.setClearColor("#060810");
        s.gl.domElement.addEventListener("webglcontextlost", onLost);
      }}
      style={{ touchAction: "pan-y" }}
    >
      <fog attach="fog" args={["#060810", 8, 24]} />
      <Suspense fallback={null}>
        <Flight host={host} onPiece={onPiece} onReady={onReady} />
        <Pace />
        <Warm onWarm={onWarm} />
      </Suspense>
    </Canvas>
  );
}
