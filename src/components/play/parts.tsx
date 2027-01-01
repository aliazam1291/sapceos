"use client";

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

/** The studio lights, blurred in advance (tools/studio-env.mjs). */
async function studioMap() {
  const img = await new THREE.ImageLoader().loadAsync("/play/studio.webp");
  const c = document.createElement("canvas");
  c.width = img.width;
  c.height = img.height;
  const g = c.getContext("2d", { willReadFrequently: true })!;
  g.drawImage(img, 0, 0);
  const px = g.getImageData(0, 0, c.width, c.height).data;
  const half = Uint16Array.from({ length: 256 }, (_, v) => THREE.DataUtils.toHalfFloat((v / 255) ** 2 * 8));
  const data = new Uint16Array(px.length);
  for (let i = 0; i < px.length; i++) data[i] = i % 4 === 3 ? 15360 : half[px[i]];
  const t = new THREE.DataTexture(data, c.width, c.height, THREE.RGBAFormat, THREE.HalfFloatType);
  t.mapping = THREE.CubeUVReflectionMapping;
  t.minFilter = t.magFilter = THREE.LinearFilter;
  t.needsUpdate = true;
  return t;
}

/** Studio lights to reflect. `Warm` waits for them. */
export function Studio() {
  const scene = useThree((s) => s.scene);
  useEffect(() => {
    let map: THREE.Texture | null = null;
    let live = true;
    scene.userData.env = studioMap().then((t) => {
      if (!live) return t.dispose();
      scene.environment = map = t;
    }, () => null);
    return () => {
      live = false;
      scene.environment = null;
      map?.dispose();
    };
  }, [scene]);
  return null;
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
    Promise.race([Promise.resolve(scene.userData.env).then(() => gl.compileAsync(scene, camera)).catch(() => null), limit]).then(() => live && onWarm());
    return () => {
      live = false;
    };
  }, [gl, scene, camera, onWarm]);
  return null;
}
