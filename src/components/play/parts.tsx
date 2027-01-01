"use client";

import { Environment, Lightformer } from "@react-three/drei";
import { useFrame, useThree } from "@react-three/fiber";
import { useEffect, useMemo, useRef } from "react";
import * as THREE from "three";
import { RoundedBoxGeometry } from "three/examples/jsm/geometries/RoundedBoxGeometry.js";

export function roundedShape(w: number, h: number, r: number) {
  const s = new THREE.Shape();
  const x = -w / 2, y = -h / 2;
  s.moveTo(x + r, y);
  s.lineTo(x + w - r, y).absarc(x + w - r, y + r, r, -Math.PI / 2, 0, false);
  s.lineTo(x + w, y + h - r).absarc(x + w - r, y + h - r, r, 0, Math.PI / 2, false);
  s.lineTo(x + r, y + h).absarc(x + r, y + h - r, r, Math.PI / 2, Math.PI, false);
  s.lineTo(x, y + r).absarc(x + r, y + r, r, Math.PI, Math.PI * 1.5, false);
  return s;
}

/** A solid, softly bevelled cut-out of a flat shape, centred on its depth. */
export function Cut({ shape, depth, bevel = 0.05, children, ...mesh }: { shape: THREE.Shape; depth: number; bevel?: number; children: React.ReactNode } & Omit<React.ComponentProps<"mesh">, "children">) {
  const geometry = useMemo(() => {
    const g = new THREE.ExtrudeGeometry(shape, { depth, bevelEnabled: bevel > 0, bevelSize: bevel, bevelThickness: bevel, bevelSegments: 5, curveSegments: 20 });
    g.translate(0, 0, -depth / 2);
    return g;
  }, [shape, depth, bevel]);
  useEffect(() => () => geometry.dispose(), [geometry]);
  return (
    <mesh geometry={geometry} {...mesh}>
      {children}
    </mesh>
  );
}

export function Box({ size, r = 0.06, children, ...mesh }: { size: [number, number, number]; r?: number; children: React.ReactNode } & Omit<React.ComponentProps<"mesh">, "children">) {
  const [w, h, d] = size;
  const geometry = useMemo(() => new RoundedBoxGeometry(w, h, d, 4, Math.min(r, w / 2, h / 2, d / 2)), [w, h, d, r]);
  useEffect(() => () => geometry.dispose(), [geometry]);
  return (
    <mesh geometry={geometry} {...mesh}>
      {children}
    </mesh>
  );
}

/** A lit screen showing a picture, cropped to fill like CSS `cover`. */
export function Screen({ w, h, r, map, top = false, ...mesh }: { w: number; h: number; r: number; map: THREE.Texture; top?: boolean } & React.ComponentProps<"mesh">) {
  const geometry = useMemo(() => {
    const g = new THREE.ShapeGeometry(roundedShape(w, h, r), 10);
    const img = map.image as { width: number; height: number };
    const a = img.width / img.height, b = w / h;
    const su = a > b ? b / a : 1, sv = a > b ? 1 : a / b;
    const p = g.attributes.position, uv = g.attributes.uv;
    for (let i = 0; i < p.count; i++) uv.setXY(i, 0.5 + (p.getX(i) / w) * su, (top ? 1 - sv / 2 : 0.5) + (p.getY(i) / h) * sv);
    return g;
  }, [w, h, r, map, top]);
  useEffect(() => () => geometry.dispose(), [geometry]);
  return (
    <mesh geometry={geometry} {...mesh}>
      <meshStandardMaterial color="#000" emissive="#fff" emissiveMap={map} emissiveIntensity={0.95} roughness={0.42} metalness={0} />
    </mesh>
  );
}

/** Studio lights to reflect, drawn here so nothing is fetched. */
export function Studio() {
  return (
    <Environment frames={1} resolution={128}>
      <color attach="background" args={["#07080c"]} />
      <Lightformer form="rect" intensity={5} position={[0, 6, 4]} rotation-x={-Math.PI / 2.6} scale={[9, 3, 1]} />
      <Lightformer form="rect" intensity={4} color="#4cc9ff" position={[-7, 1, 1]} rotation-y={Math.PI / 2} scale={[6, 5, 1]} />
      <Lightformer form="rect" intensity={4} color="#9a6bff" position={[7, 0, 1]} rotation-y={-Math.PI / 2} scale={[6, 5, 1]} />
      <Lightformer form="rect" intensity={1.2} position={[0, 0, 9]} rotation-y={Math.PI} scale={[3, 5, 1]} />
    </Environment>
  );
}

/** Draws at a lower resolution when this computer cannot keep up. */
export function Pace() {
  const { gl, setDpr } = useThree();
  const t = useRef({ n: 0, at: 0 });
  useFrame(() => {
    const now = performance.now();
    const s = t.current;
    // A gap is a pause (off screen, another tab), not a slow frame.
    if (!s.at || now - s.at > 1500) t.current = { n: 0, at: now };
    else if (++s.n === 45) {
      const fps = (45 * 1000) / (now - s.at);
      const dpr = gl.getPixelRatio();
      if (fps < 50 && dpr > 0.75) setDpr(Math.max(0.75, dpr * 0.85));
      t.current = { n: 0, at: now };
    }
  });
  return null;
}

/** Prepares the scene's shaders off the main thread before the first frame. */
export function Warm({ onWarm }: { onWarm: () => void }) {
  const { gl, scene, camera } = useThree();
  useEffect(() => {
    let live = true;
    const limit = new Promise((r) => setTimeout(r, 4000));
    Promise.race([gl.compileAsync(scene, camera).catch(() => null), limit]).then(() => live && onWarm());
    return () => {
      live = false;
    };
  }, [gl, scene, camera, onWarm]);
  return null;
}

export const arrow = (() => {
  const s = new THREE.Shape();
  ([[-0.42, 0.62], [-0.42, -0.5], [-0.14, -0.26], [0.06, -0.7], [0.28, -0.6], [0.09, -0.17], [0.46, -0.14]] as const).forEach(([x, y], i) => (i ? s.lineTo(x, y) : s.moveTo(x, y)));
  s.closePath();
  return s;
})();
