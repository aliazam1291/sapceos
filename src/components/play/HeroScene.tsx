"use client";

import { useTexture } from "@react-three/drei";
import { Canvas, useFrame, useThree, type ThreeEvent } from "@react-three/fiber";
import { Suspense, useCallback, useEffect, useMemo, useRef, useState, type RefObject } from "react";
import * as THREE from "three";
import { quietGL } from "@/lib/gl";
import { decidePerfLevel } from "@/lib/perf";
import { arrow, Box, Cut, roundedShape, Screen, Studio, Warm } from "./parts";

export type Picked = { title: string; what: string; href: string } | null;

type Piece = {
  kind: "laptop" | "phone" | "slab" | "cursor" | "toggle" | "play";
  at: [number, number, number];
  turn: [number, number, number];
  r: number;
  img?: string;
  size?: [number, number];
  info?: NonNullable<Picked>;
};

const dome = (n: string) => `/studio/dome/${n}.webp`;
const studio = (title: string, what: string) => ({ title, what, href: "/studio" });

// Where each thing floats when it is left alone.
const PIECES: Piece[] = [
  { kind: "laptop", at: [0.1, 0.25, 0.2], turn: [0.14, -0.42, 0.05], r: 1.45, img: "/play/laptop.webp", info: { title: "DumbMoney", what: "My own company, live", href: "/dumbmoney" } },
  { kind: "phone", at: [-2.15, -1.25, 1.1], turn: [-0.1, 0.45, 0.16], r: 0.85, img: "/play/phone.webp", info: { title: "DumbMoney on a phone", what: "My own company, live", href: "/dumbmoney" } },
  { kind: "slab", size: [2.3, 1.45], at: [2.35, 2.05, -0.5], turn: [0.1, -0.5, -0.1], r: 1.0, img: dome("wolf-casa-site"), info: studio("Wolf Casa", "Website, content and branding") },
  { kind: "slab", size: [2.0, 1.56], at: [-1.75, 2.05, -0.3], turn: [0.16, 0.46, 0.12], r: 1.0, img: dome("sunder-masala-case"), info: studio("Sunder Masala", "Brand strategy and website") },
  { kind: "slab", size: [1.25, 1.25], at: [2.75, 0.05, 0.9], turn: [-0.05, -0.55, 0.14], r: 0.75, img: dome("talent-connect-logo-brand-identity-visua"), info: studio("Talent Connect", "Logo and identity") },
  { kind: "slab", size: [2.0, 1.3], at: [1.6, -2.05, 0.5], turn: [-0.2, -0.36, 0.1], r: 0.95, img: dome("tedx-srmist-web-design-app-design"), info: studio("TEDxSRMIST", "Website and app design") },
  { kind: "slab", size: [1.1, 1.5], at: [-0.45, -2.3, -0.3], turn: [-0.2, 0.3, -0.14], r: 0.8, img: dome("rois-logo-clothing-brand"), info: studio("Rois", "Logo for a clothing brand") },
  { kind: "slab", size: [1.1, 1.4], at: [-2.95, 0.75, -1.2], turn: [0.05, 0.6, -0.1], r: 0.8, img: dome("poster-illustration"), info: studio("Poster illustration", "Print") },
  { kind: "cursor", at: [1.5, 1.05, 2.0], turn: [0.1, -0.4, -0.12], r: 0.55 },
  { kind: "toggle", at: [-1.0, -0.85, 2.1], turn: [-0.15, 0.35, 0.12], r: 0.5 },
  { kind: "play", at: [3.3, -1.3, 0.1], turn: [0, -0.5, 0.1], r: 0.5 },
];
const IMAGES = PIECES.flatMap((p) => (p.img ? [p.img] : []));

const clamp = (v: number, a: number, b: number) => Math.min(b, Math.max(a, v));
const METAL = "#c9ced8";

function Body({ piece, map, night, knob }: { piece: Piece; map?: THREE.Texture; night: boolean; knob: RefObject<THREE.Group | null> }) {
  const pill = useMemo(() => roundedShape(1.15, 0.6, 0.3), []);
  const disc = useMemo(() => new THREE.Shape().absarc(0, 0, 0.4, 0, Math.PI * 2, false) as THREE.Shape, []);
  const tri = useMemo(() => {
    const s = new THREE.Shape();
    s.moveTo(-0.11, -0.17);
    s.lineTo(0.18, 0);
    s.lineTo(-0.11, 0.17);
    s.closePath();
    return s;
  }, []);
  switch (piece.kind) {
    case "laptop":
      return (
        <group position={[0, -0.25, 0]}>
          <group position={[0, -0.75, -0.55]} rotation-x={-0.2}>
            <Box size={[3.1, 2.0, 0.09]} r={0.045} position={[0, 1, 0]}>
              <meshStandardMaterial color={METAL} metalness={0.9} roughness={0.28} />
            </Box>
            <Screen w={2.94} h={1.84} r={0.06} map={map!} top position={[0, 1, 0.048]} />
          </group>
          <Box size={[3.1, 0.1, 2.0]} r={0.05} position={[0, -0.8, 0.5]}>
            <meshStandardMaterial color={METAL} metalness={0.9} roughness={0.28} />
          </Box>
          <mesh position={[0, -0.747, 0.2]} rotation-x={-Math.PI / 2}>
            <planeGeometry args={[2.7, 0.95]} />
            <meshStandardMaterial color="#15171c" roughness={0.6} />
          </mesh>
          {[0, 1, 2, 3, 4].map((i) => (
            <mesh key={i} position={[0, -0.744, -0.17 + i * 0.185]} rotation-x={-Math.PI / 2}>
              <planeGeometry args={[2.6, 0.02]} />
              <meshStandardMaterial color="#5a6070" roughness={0.6} />
            </mesh>
          ))}
          <mesh position={[0, -0.747, 1.07]} rotation-x={-Math.PI / 2}>
            <planeGeometry args={[1.05, 0.6]} />
            <meshStandardMaterial color="#aeb4c0" metalness={0.7} roughness={0.4} />
          </mesh>
        </group>
      );
    case "phone":
      return (
        <>
          <Box size={[0.98, 2.06, 0.13]} r={0.065}>
            <meshStandardMaterial color="#20232b" metalness={0.9} roughness={0.22} />
          </Box>
          <Screen w={0.9} h={1.98} r={0.1} map={map!} top position={[0, 0, 0.068]} />
          <Screen w={0.9} h={1.98} r={0.1} map={map!} top position={[0, 0, -0.068]} rotation-y={Math.PI} />
        </>
      );
    case "slab": {
      const [w, h] = piece.size!;
      return (
        <>
          <Box size={[w + 0.08, h + 0.08, 0.12]} r={0.06}>
            <meshStandardMaterial color="#e9ecf3" metalness={0.15} roughness={0.2} />
          </Box>
          <Screen w={w} h={h} r={0.06} map={map!} position={[0, 0, 0.063]} />
          <Screen w={w} h={h} r={0.06} map={map!} position={[0, 0, -0.063]} rotation-y={Math.PI} />
        </>
      );
    }
    case "cursor":
      return (
        <Cut shape={arrow} depth={0.16} bevel={0.06}>
          <meshStandardMaterial color="#38bdf8" roughness={0.14} metalness={0.1} />
        </Cut>
      );
    case "play":
      return (
        <>
          <Cut shape={disc} depth={0.16} bevel={0.06}>
            <meshStandardMaterial color="#ff5d3b" roughness={0.16} />
          </Cut>
          {[1, -1].map((s) => (
            <Cut key={s} shape={tri} depth={0.06} bevel={0.02} position={[0, 0, 0.15 * s]}>
              <meshStandardMaterial color="#fff" roughness={0.25} />
            </Cut>
          ))}
        </>
      );
    case "toggle":
      return (
        <>
          <Cut shape={pill} depth={0.18} bevel={0.05}>
            <meshStandardMaterial color={night ? "#7c5cff" : "#ffb020"} roughness={0.16} />
          </Cut>
          <group ref={knob}>
            <mesh>
              <sphereGeometry args={[0.235, 32, 24]} />
              <meshStandardMaterial color="#fff" roughness={0.15} />
            </mesh>
          </group>
        </>
      );
  }
}

type Props = { host: RefObject<HTMLElement | null>; picked: Picked; onPick: (p: Picked) => void; onLive: () => void; live: boolean; onLost: () => void };

function World({ host, picked, onPick, onReady }: Pick<Props, "host" | "picked" | "onPick"> & { onReady: () => void }) {
  const maps = useTexture(IMAGES) as THREE.Texture[];
  const { camera, gl } = useThree();
  const [night, setNight] = useState(true);
  const knob = useRef<THREE.Group>(null);
  const root = useRef<THREE.Group>(null);
  const key = useRef<THREE.DirectionalLight>(null);
  const fill = useRef<THREE.PointLight>(null);
  const nodes = useRef<(THREE.Group | null)[]>([]);

  useMemo(() => {
    for (const t of maps) {
      t.colorSpace = THREE.SRGBColorSpace;
      t.anisotropy = 4;
    }
  }, [maps]);

  const bodies = useMemo(
    () =>
      PIECES.map((p, i) => ({
        home: new THREE.Vector3(...p.at),
        turn: new THREE.Quaternion().setFromEuler(new THREE.Euler(...p.turn)),
        // They start gathered at the middle and spread out.
        p: new THREE.Vector3(...p.at).multiplyScalar(0.25).add(new THREE.Vector3(0, 0, -3)),
        q: new THREE.Quaternion().setFromEuler(new THREE.Euler(i, i * 2, i * 3)),
        v: new THREE.Vector3(),
        w: new THREE.Vector3(),
        r: p.r,
      })),
    [],
  );
  const s = useRef({ held: -1, moved: 0, mouse: new THREE.Vector3(99, 99, 0), over: false, ndc: new THREE.Vector2(), frames: 0, heldZ: 0, scroll: 0 });
  const t = useMemo(() => ({ a: new THREE.Vector3(), b: new THREE.Vector3(), q: new THREE.Quaternion(), e: new THREE.Quaternion(), ray: new THREE.Raycaster(), plane: new THREE.Plane(new THREE.Vector3(0, 0, 1)) }), []);

  // The pointer, in the cluster's own space, on the plane of whatever is held.
  useEffect(() => {
    const el = host.current!;
    const st = s.current;
    const move = (e: PointerEvent) => {
      const r = gl.domElement.getBoundingClientRect();
      const x = ((e.clientX - r.left) / r.width) * 2 - 1, y = 1 - ((e.clientY - r.top) / r.height) * 2;
      st.moved += Math.hypot(x - st.ndc.x, y - st.ndc.y);
      st.ndc.set(x, y);
      st.over = (e.pointerType === "mouse" && Math.abs(y) <= 1) || st.held >= 0;
      t.ray.setFromCamera(st.ndc, camera);
      const g = root.current;
      if (!g) return;
      t.plane.constant = -(st.held >= 0 ? st.heldZ : 0.6) * g.scale.x;
      if (t.ray.ray.intersectPlane(t.plane, t.a)) st.mouse.copy(g.worldToLocal(t.a));
    };
    const up = () => {
      st.held = -1;
      el.style.cursor = "";
    };
    const out = () => (st.over = false);
    addEventListener("pointermove", move, { passive: true });
    addEventListener("pointerup", up);
    addEventListener("pointercancel", up);
    document.documentElement.addEventListener("pointerleave", out);
    return () => {
      removeEventListener("pointermove", move);
      removeEventListener("pointerup", up);
      removeEventListener("pointercancel", up);
      document.documentElement.removeEventListener("pointerleave", out);
    };
  }, [camera, gl, host, t]);

  const down = (e: ThreeEvent<PointerEvent>, i: number) => {
    e.stopPropagation();
    const st = s.current;
    st.held = i;
    st.moved = 0;
    st.heldZ = bodies[i].p.z;
    st.mouse.copy(bodies[i].p);
    host.current!.style.cursor = "grabbing";
  };
  const tap = (e: ThreeEvent<MouseEvent>, piece: Piece) => {
    e.stopPropagation();
    if (e.delta > 8) return;
    if (piece.kind === "toggle") setNight((n) => !n);
    else if (piece.info) onPick(picked?.title === piece.info.title ? null : piece.info);
    else bodies[PIECES.indexOf(piece)].w.y += 16;
  };

  useFrame((state, delta) => {
    const g = root.current!;
    const st = s.current;
    const dt = Math.min(delta, 1 / 30);
    const time = state.clock.elapsedTime;
    const { width, height } = state.viewport;
    const phone = window.innerWidth < 768;
    g.scale.setScalar(phone ? Math.min(width / 7.4, (height * 0.42) / 6.2) : Math.min((width * 0.54) / 7.4, height / 7.2));
    g.position.set(phone ? 0 : width * 0.232, phone ? height * 0.265 : 0, 0);

    const scroll = clamp(-host.current!.getBoundingClientRect().top / window.innerHeight, 0, 1);
    st.scroll += (scroll - st.scroll) * (1 - Math.exp(-dt * 7));
    const open = 1 + st.scroll * 0.9;

    for (let i = 0; i < bodies.length; i++) {
      const b = bodies[i];
      const chosen = picked !== null && PIECES[i].info?.title === picked.title;
      let k = 9, d = 3.2;
      t.a.copy(b.home).multiplyScalar(open);
      t.a.y += Math.sin(time * 0.8 + i * 1.7) * 0.09 + st.scroll * (i % 3) * 0.8;
      t.a.z += st.scroll * ((i % 4) - 1) * 1.4;
      t.q.copy(b.turn);
      t.e.setFromEuler(new THREE.Euler(Math.sin(time * 0.6 + i) * 0.06 - st.ndc.y * 0.14 + st.scroll * (i % 2 ? 1 : -1), Math.cos(time * 0.5 + i) * 0.08 + st.ndc.x * 0.2, st.scroll * 0.6 * (i % 2 ? 1 : -1)));
      t.q.premultiply(t.e);
      if (chosen) {
        t.a.set(0, 0, 3.4);
        t.q.setFromEuler(new THREE.Euler(-st.ndc.y * 0.16 + (PIECES[i].kind === "laptop" ? 0.12 : 0), (st.ndc.x - 0.4) * 0.3, 0));
        k = 26;
        d = 8;
      } else if (picked) t.a.multiplyScalar(1.12).setZ(t.a.z - 1.8);
      if (st.held === i) {
        t.a.copy(st.mouse);
        k = 130;
        d = 17;
      }
      b.v.addScaledVector(t.a.sub(b.p), k * dt);

      // Nothing passes through its neighbour.
      for (let j = i + 1; j < bodies.length; j++) {
        const c = bodies[j];
        t.b.subVectors(b.p, c.p);
        const gap = (b.r + c.r) * 0.86 - t.b.length();
        if (gap > 0) {
          t.b.normalize().multiplyScalar(gap * 30 * dt);
          if (!chosen) b.v.add(t.b);
          c.v.sub(t.b);
        }
      }
      // And everything makes way for the pointer.
      if (st.over && st.held < 0 && !chosen) {
        const dx = b.p.x - st.mouse.x, dy = b.p.y - st.mouse.y, l = Math.hypot(dx, dy) + 0.01, reach = b.r + 0.35;
        if (l < reach) {
          const f = (1 - l / reach) * 9 * dt;
          b.v.x += (dx / l) * f;
          b.v.y += (dy / l) * f;
          b.w.y += (dx / l) * f * 0.8;
          b.w.x -= (dy / l) * f * 0.8;
        }
      }
      b.v.multiplyScalar(Math.exp(-d * dt)).clampLength(0, 30);
      b.p.addScaledVector(b.v, dt);

      // Turn back towards rest; a dragged thing swings with its speed.
      t.q.multiply(t.e.copy(b.q).invert());
      if (t.q.w < 0) t.q.set(-t.q.x, -t.q.y, -t.q.z, -t.q.w);
      const turn = chosen ? 60 : 16;
      b.w.x += (t.q.x * turn - (st.held === i ? b.v.y * 0.7 : 0)) * dt;
      b.w.y += (t.q.y * turn + (st.held === i ? b.v.x * 0.7 : 0)) * dt;
      b.w.z += t.q.z * turn * dt;
      b.w.multiplyScalar(Math.exp(-(chosen ? 7 : 2.6) * dt));
      const a = b.w.length() * dt;
      if (a > 1e-6) b.q.premultiply(t.e.setFromAxisAngle(t.b.copy(b.w).normalize(), a)).normalize();

      const n = nodes.current[i];
      n?.position.copy(b.p);
      n?.quaternion.copy(b.q);
    }

    const ease = 1 - Math.exp(-dt * 9);
    if (knob.current) {
      knob.current.position.x += ((night ? 0.27 : -0.27) - knob.current.position.x) * ease;
      knob.current.position.z = 0.16;
    }
    key.current?.color.lerp(t1.set(night ? "#eaf2ff" : "#ffb35c"), ease * 0.5);
    if (fill.current) {
      fill.current.color.lerp(t1.set(night ? "#3aa8ff" : "#ff4d2e"), ease * 0.5);
      fill.current.position.set(g.position.x + st.ndc.x * 2, g.position.y + st.ndc.y * 2, 5);
    }
    if (++st.frames === 3) onReady();
  });

  let image = 0;
  return (
    <>
      <directionalLight ref={key} position={[-3, 6, 6]} intensity={2.2} color="#eaf2ff" />
      <pointLight ref={fill} intensity={26} distance={16} color="#3aa8ff" />
      <mesh position={[0, 0, -9]} onClick={() => onPick(null)}>
        <planeGeometry args={[60, 40]} />
        <meshBasicMaterial transparent opacity={0} depthWrite={false} />
      </mesh>
      <group ref={root}>
        {PIECES.map((piece, i) => {
          const map = piece.img ? maps[image++] : undefined;
          return (
            <group
              key={i}
              ref={(n) => {
                nodes.current[i] = n;
              }}
              onPointerDown={(e) => down(e, i)}
              onClick={(e) => tap(e, piece)}
              onPointerOver={(e) => {
                e.stopPropagation();
                if (s.current.held < 0) host.current!.style.cursor = "grab";
              }}
              onPointerOut={() => {
                if (s.current.held < 0 && host.current) host.current.style.cursor = "";
              }}
            >
              <Body piece={piece} map={map} night={night} knob={knob} />
            </group>
          );
        })}
      </group>
    </>
  );
}
const t1 = new THREE.Color();

export default function HeroScene({ host, picked, onPick, onLive, live, onLost }: Props) {
  const [warm, setWarm] = useState(false);
  const onWarm = useCallback(() => setWarm(true), []);
  return (
    <Canvas
      camera={{ fov: 30, position: [0, 0, 15] }}
      dpr={[1, decidePerfLevel() === "low" ? 1.25 : 1.75]}
      frameloop={warm && live ? "always" : "never"}
      gl={{ antialias: true, alpha: true }}
      onCreated={(st) => {
        quietGL(st);
        st.gl.domElement.addEventListener("webglcontextlost", onLost);
      }}
    >
      <Suspense fallback={null}>
        <Studio />
        <World host={host} picked={picked} onPick={onPick} onReady={onLive} />
        <Warm onWarm={onWarm} />
      </Suspense>
    </Canvas>
  );
}
