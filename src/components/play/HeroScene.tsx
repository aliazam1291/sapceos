"use client";

import { useTexture } from "@react-three/drei";
import { Canvas, useFrame, useThree, type ThreeEvent } from "@react-three/fiber";
import { Suspense, useCallback, useEffect, useMemo, useRef, useState, type RefObject } from "react";
import * as THREE from "three";
import { quietGL } from "@/lib/gl";
import { decidePerfLevel } from "@/lib/perf";
import { Answers, gloss, Roles, Shop, type Act } from "./CardObjects";
import { Box, Cut, Pace, Screen, Studio, Warm } from "./parts";

export type Picked = { title: string; what: string; href: string } | null;

type Kind = "laptop" | "slab" | "shop" | "answers" | "lock" | "matrix" | "doc" | "contrast" | "clock";
type Piece = {
  kind: Kind;
  /** Its row once sorted: products, design, tools. */
  row: 0 | 1 | 2;
  /** Where it floats in the mess. */
  at: [number, number, number];
  turn: [number, number, number];
  /** Size in the mess, and how wide the model is. */
  s: number;
  half: number;
  img?: string;
  size?: [number, number];
  info: NonNullable<Picked>;
};

const dome = (n: string) => `/studio/dome/${n}.webp`;
const design = (title: string, what: string) => ({ title, what, href: "/studio" });
const tool = (title: string, slug: string) => ({ title, what: "Free tool", href: `/tools/${slug}` });

// Everything here is real: a product he runs or owns, a design, or a tool to use.
const PIECES: Piece[] = [
  { kind: "laptop", row: 0, at: [0.1, 0.45, 0.2], turn: [0.14, -0.42, 0.05], s: 0.92, half: 1.6, img: "/play/laptop.webp", info: { title: "DumbMoney", what: "My own company, live", href: "/dumbmoney" } },
  { kind: "shop", row: 0, at: [-2.15, -1.1, 0.9], turn: [0.3, 0.5, 0.2], s: 0.68, half: 1.15, info: { title: "Mappls Shop", what: "4× collections", href: "/missions/mappls-shop-admin" } },
  { kind: "answers", row: 0, at: [2.75, -0.35, 0.8], turn: [0.1, -0.6, -0.16], s: 0.6, half: 1.25, info: { title: "Mappls Intouch", what: "10,000+ active vehicles", href: "/missions/intouch" } },
  { kind: "lock", row: 0, at: [1.1, -1.05, 2], turn: [0.1, -0.4, 0.22], s: 0.46, half: 1.1, info: { title: "Indane Yatra Mitra", what: "4.5 out of 5 on Google Play", href: "/missions/indane-yatra-mitra" } },
  { kind: "slab", row: 1, size: [2.0, 1.56], s: 0.95, half: 1.1, at: [-1.75, 1.95, -0.3], turn: [0.16, 0.46, 0.12], img: dome("sunder-masala-case"), info: design("Sunder Masala", "Brand strategy and website") },
  { kind: "slab", row: 1, size: [2.3, 1.45], s: 0.9, half: 1.25, at: [2.3, 2.1, -0.5], turn: [0.1, -0.5, -0.1], img: dome("wolf-casa-site"), info: design("Wolf Casa", "Website, content and branding") },
  { kind: "slab", row: 1, size: [1.5, 1.5], s: 0.8, half: 0.95, at: [3.3, 0.95, -0.6], turn: [-0.05, -0.55, 0.14], img: dome("talent-connect-logo-brand-identity-visua"), info: design("Talent Connect", "Logo and identity") },
  { kind: "slab", row: 1, size: [2.0, 1.3], s: 0.9, half: 1.1, at: [1.9, -2.2, 0.3], turn: [-0.2, -0.36, 0.1], img: dome("tedx-srmist-web-design-app-design"), info: design("TEDxSRMIST", "Website and app design") },
  { kind: "slab", row: 1, size: [1.1, 1.5], s: 0.9, half: 0.85, at: [-0.5, -2.35, -0.3], turn: [-0.2, 0.3, -0.14], img: dome("rois-logo-clothing-brand"), info: design("Rois", "Logo for a clothing brand") },
  { kind: "matrix", row: 2, at: [-3.05, 0.6, -0.7], turn: [0.1, 0.6, -0.16], s: 0.62, half: 0.9, info: tool("Impact effort matrix", "impact-effort-matrix") },
  { kind: "doc", row: 2, at: [0.35, 2.5, -0.9], turn: [0.3, -0.2, 0.2], s: 0.55, half: 0.95, info: tool("PRD generator", "prd-generator") },
  { kind: "contrast", row: 2, at: [3.3, -1.75, 0.2], turn: [0, -0.5, 0.3], s: 0.55, half: 0.85, info: tool("Colour contrast checker", "color-contrast-checker") },
  { kind: "clock", row: 2, at: [-0.95, -0.8, 2.1], turn: [-0.15, 0.4, 0.14], s: 0.5, half: 0.85, info: tool("Meeting cost calculator", "meeting-cost-calculator") },
];
const IMAGES = PIECES.flatMap((p) => (p.img ? [p.img] : []));

const clamp = (v: number, a: number, b: number) => Math.min(b, Math.max(a, v));
const METAL = "#c9ced8";

const circle = new THREE.Shape().absarc(0, 0, 0.72, 0, Math.PI * 2, false) as THREE.Shape;
const halfDisc = new THREE.Shape().absarc(0, 0, 0.5, -Math.PI / 2, Math.PI / 2, false) as THREE.Shape;
const ORANGE = "#ff6a3d";

/** The clock on a meeting: its hand runs, faster when pointed at. */
function Clock({ act }: { act: Act }) {
  const hand = useRef<THREE.Group>(null);
  useFrame((_, dt) => {
    hand.current!.rotation.z -= Math.min(dt, 0.05) * (0.5 + act.current * 7);
  });
  return (
    <>
      <Cut shape={circle} depth={0.16} bevel={0.07}>{gloss(ORANGE, 0.18)}</Cut>
      <mesh position-z={0.16}>
        <circleGeometry args={[0.6, 48]} />
        {gloss("#fff6ea", 0.35)}
      </mesh>
      <Box size={[0.07, 0.34, 0.05]} r={0.025} position={[0, 0.15, 0.19]}>{gloss("#1a1512")}</Box>
      <group ref={hand} position-z={0.22}>
        <Box size={[0.05, 0.5, 0.04]} r={0.02} position={[0, 0.21, 0]}>{gloss(ORANGE)}</Box>
      </group>
    </>
  );
}

/** The matrix: its ideas change places when pointed at. */
function Matrix({ act }: { act: Act }) {
  const dots = useRef<(THREE.Group | null)[]>([]);
  useFrame(({ clock }) => {
    dots.current.forEach((d, i) => {
      if (!d) return;
      const k = clock.elapsedTime * 2 * act.current + i * 1.57 + 0.78;
      d.position.set(Math.cos(k) * 0.5, Math.sin(k) * 0.5, 0.15 + act.current * 0.1);
    });
  });
  return (
    <>
      <Box size={[1.7, 1.7, 0.16]} r={0.08}>{gloss("#fff6ea", 0.3)}</Box>
      <Box size={[0.04, 1.5, 0.03]} r={0.01} position-z={0.085}>{gloss("#8b8378")}</Box>
      <Box size={[1.5, 0.04, 0.03]} r={0.01} position-z={0.085}>{gloss("#8b8378")}</Box>
      {[ORANGE, "#2f9bff", "#16b77a", "#8b5cf6"].map((c, i) => (
        <group key={c} ref={(n) => { dots.current[i] = n; }}>
          <Box size={[0.44, 0.3, 0.14]} r={0.07}>{gloss(c, 0.2)}</Box>
        </group>
      ))}
    </>
  );
}

/** A one-page document with its boxes ticked. */
function Doc({ act }: { act: Act }) {
  const pen = useRef<THREE.Group>(null);
  useFrame(({ clock }) => {
    pen.current!.position.x = 0.55 + Math.sin(clock.elapsedTime * 9) * 0.14 * act.current;
    pen.current!.position.y = -0.35 + act.current * 0.25;
  });
  return (
    <>
      <Box size={[1.35, 1.8, 0.1]} r={0.05}>{gloss("#fff6ea", 0.3)}</Box>
      <Box size={[0.75, 0.13, 0.04]} r={0.02} position={[-0.17, 0.62, 0.05]}>{gloss("#1a1512")}</Box>
      {[0.28, -0.04, -0.36].map((y) => (
        <group key={y} position-y={y}>
          <Box size={[0.17, 0.17, 0.07]} r={0.03} position={[-0.46, 0, 0.05]}>{gloss("#16b77a", 0.2)}</Box>
          <Box size={[0.72, 0.07, 0.03]} r={0.015} position={[0.1, 0, 0.05]}>{gloss("#a79e92")}</Box>
        </group>
      ))}
      <group ref={pen} position={[0.55, -0.35, 0.3]} rotation={[0.5, 0, -0.6]}>
        <mesh>
          <cylinderGeometry args={[0.08, 0.08, 0.9, 20]} />
          {gloss(ORANGE, 0.2)}
        </mesh>
        <mesh position-y={-0.54} rotation-x={Math.PI}>
          <coneGeometry args={[0.08, 0.2, 20]} />
          {gloss("#1a1512")}
        </mesh>
      </group>
    </>
  );
}

/** Light on dark, dark on light. */
function Contrast({ act }: { act: Act }) {
  const g = useRef<THREE.Group>(null);
  useFrame((_, dt) => {
    g.current!.rotation.z += Math.min(dt, 0.05) * act.current * 4;
  });
  return (
    <group ref={g}>
      <Cut shape={circle} depth={0.18} bevel={0.06}>{gloss("#fff6ea", 0.2)}</Cut>
      <Cut shape={halfDisc} depth={0.12} bevel={0.03} position-z={0.14}>{gloss("#14110f", 0.2)}</Cut>
    </group>
  );
}

function Body({ piece, map, act }: { piece: Piece; map?: THREE.Texture; act: Act }) {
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
    case "shop":
      return <Shop act={act} />;
    case "answers":
      return <Answers act={act} />;
    case "lock":
      return <Roles act={act} />;
    case "matrix":
      return <Matrix act={act} />;
    case "doc":
      return <Doc act={act} />;
    case "contrast":
      return <Contrast act={act} />;
    case "clock":
      return <Clock act={act} />;
  }
}

type Props = { host: RefObject<HTMLElement | null>; picked: Picked; onPick: (p: Picked) => void; onPoint: (p: Picked) => void; sorted: boolean; onLive: () => void; live: boolean; onLost: () => void };

function World({ host, picked, onPick, onPoint, sorted, onReady }: Pick<Props, "host" | "picked" | "onPick" | "onPoint" | "sorted"> & { onReady: () => void }) {
  const maps = useTexture(IMAGES) as THREE.Texture[];
  const { camera, gl } = useThree();
  const root = useRef<THREE.Group>(null);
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
        r: p.half * p.s,
        s: p.s,
        act: { current: 0 },
      })),
    [],
  );
  const s = useRef({ held: -1, moved: 0, mouse: new THREE.Vector3(99, 99, 0), over: false, ndc: new THREE.Vector2(), frames: 0, heldZ: 0, hover: -1 });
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
    onPick(picked?.title === piece.info.title ? null : piece.info);
  };

  useFrame((state, delta) => {
    const g = root.current!;
    const st = s.current;
    const dt = Math.min(delta, 1 / 30);
    const time = state.clock.elapsedTime;
    const { width, height } = state.viewport;
    const phone = window.innerWidth < 768;
    g.scale.setScalar(phone ? Math.min(width / 8.3, (height * 0.38) / 6.2) : Math.min((width * 0.54) / 7.4, height / 7.2));
    g.position.set(phone ? 0 : width * 0.232, phone ? height * 0.24 : 0, 0);

    for (let i = 0; i < bodies.length; i++) {
      const b = bodies[i];
      const chosen = picked !== null && PIECES[i].info?.title === picked.title;
      const piece = PIECES[i];
      let k = 9, d = 3.2, size = piece.s;
      t.a.copy(b.home);
      t.a.y += Math.sin(time * 0.8 + i * 1.7) * 0.09;
      t.q.copy(b.turn);
      t.e.setFromEuler(new THREE.Euler(Math.sin(time * 0.6 + i) * 0.06 - st.ndc.y * 0.14, Math.cos(time * 0.5 + i) * 0.08 + st.ndc.x * 0.2, 0));
      t.q.premultiply(t.e);
      if (sorted) {
        // Three rows, each in its own third of the screen, beside its name.
        const row = PIECES.filter((p) => p.row === piece.row);
        const n = row.indexOf(piece);
        const left = phone ? -0.46 : -0.1, room = phone ? 0.92 : 0.56;
        const cell = (room * width) / row.length;
        // The button keeps the strip below the rows (HeroPlay).
        const third = (height * (1 - 80 / state.size.height)) / 3;
        t.a.set(left * width + cell * (n + 0.5), height / 2 - third * (piece.row + (phone ? 0.64 : 0.5)), 0).sub(g.position).divideScalar(g.scale.x);
        t.a.y += Math.sin(time * 0.9 + n) * 0.03;
        size = (Math.min(cell * 0.86, third * (phone ? 0.52 : 0.72)) / (2 * piece.half)) / g.scale.x;
        t.q.setFromEuler(new THREE.Euler((piece.kind === "laptop" ? 0.16 : 0.08) - st.ndc.y * 0.1, (piece.kind === "slab" ? -0.12 : -0.38) + st.ndc.x * 0.25, 0));
        k = 30 - n * 2;
        d = 8.5;
      }
      const over = st.hover === i || st.held === i || chosen;
      b.act.current += ((over ? 1 : 0) - b.act.current) * (1 - Math.exp(-dt * 7));
      size *= 1 + b.act.current * 0.1;
      if (chosen) {
        t.a.set(0, 0, 3.4);
        t.q.setFromEuler(new THREE.Euler(-st.ndc.y * 0.16 + (piece.kind === "laptop" ? 0.12 : 0), (st.ndc.x - 0.4) * 0.3, 0));
        size = (1.9 / piece.half) * (phone ? 0.8 : 1);
        k = 26;
        d = 8;
      } else if (picked && !sorted) t.a.multiplyScalar(1.12).setZ(t.a.z - 1.8);
      if (st.held === i) {
        t.a.copy(st.mouse);
        k = 130;
        d = 17;
      }
      b.v.addScaledVector(t.a.sub(b.p), k * dt);

      b.s += (size - b.s) * (1 - Math.exp(-dt * 6));
      b.r = piece.half * b.s;

      // Nothing passes through its neighbour.
      for (let j = i + 1; !sorted && j < bodies.length; j++) {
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
      if (st.over && st.held < 0 && !chosen && !sorted) {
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
      const turn = chosen || sorted ? 60 : 16;
      b.w.x += (t.q.x * turn - (st.held === i ? b.v.y * 0.7 : 0)) * dt;
      b.w.y += (t.q.y * turn + (st.held === i ? b.v.x * 0.7 : 0)) * dt;
      b.w.z += t.q.z * turn * dt;
      b.w.multiplyScalar(Math.exp(-(chosen || sorted ? 7 : 2.6) * dt));
      const a = b.w.length() * dt;
      if (a > 1e-6) b.q.premultiply(t.e.setFromAxisAngle(t.b.copy(b.w).normalize(), a)).normalize();

      const n = nodes.current[i];
      n?.position.copy(b.p);
      n?.quaternion.copy(b.q);
      n?.scale.setScalar(b.s);
    }

    fill.current?.position.set(g.position.x + st.ndc.x * 2, g.position.y + st.ndc.y * 2, 5);
    if (++st.frames === 3) onReady();
  });

  let image = 0;
  return (
    <>
      <directionalLight position={[-3, 6, 6]} intensity={2.2} color="#eaf2ff" />
      <pointLight ref={fill} intensity={26} distance={16} color="#ff8a5c" />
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
                s.current.hover = i;
                onPoint(piece.info);
                if (s.current.held < 0) host.current!.style.cursor = "grab";
              }}
              onPointerOut={() => {
                if (s.current.hover === i) s.current.hover = -1;
                onPoint(null);
                if (s.current.held < 0 && host.current) host.current.style.cursor = "";
              }}
            >
              <Body piece={piece} map={map} act={bodies[i].act} />
            </group>
          );
        })}
      </group>
    </>
  );
}

export default function HeroScene({ host, picked, onPick, onPoint, sorted, onLive, live, onLost }: Props) {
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
        <World host={host} picked={picked} onPick={onPick} onPoint={onPoint} sorted={sorted} onReady={onLive} />
        <Pace />
        <Warm onWarm={onWarm} />
      </Suspense>
    </Canvas>
  );
}
