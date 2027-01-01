"use client";

import { Canvas, useFrame, useThree } from "@react-three/fiber";
import { useCallback, useEffect, useMemo, useRef, useState, type RefObject } from "react";
import * as THREE from "three";
import { quietGL } from "@/lib/gl";
import { decidePerfLevel } from "@/lib/perf";
import { Box, Cut, roundedShape, Pace, Studio, Warm } from "./parts";

/** How lively an object is: 0 left alone, 1 pointed at. */
export type Act = RefObject<number>;
export const gloss = (color: string, roughness = 0.2, metalness = 0) => <meshStandardMaterial color={color} roughness={roughness} metalness={metalness} />;

/** A shop where you pay for yourself: the card taps the counter. */
export function Shop({ act }: { act: Act }) {
  const card = useRef<THREE.Group>(null);
  useFrame(({ clock }) => {
    const a = act.current;
    card.current!.position.set(0.5, -0.3 + a * 0.25 + Math.abs(Math.sin(clock.elapsedTime * 4)) * a * 0.22, 0.75);
    card.current!.rotation.set(-0.2 - a * 0.5, -0.25 + a * 0.3, -0.22);
  });
  return (
    <group position-y={0.05}>
      <Box size={[1.9, 1.5, 0.9]} r={0.08} position={[0, -0.15, -0.15]}>{gloss("#e8edf7")}</Box>
      <Box size={[1.5, 0.62, 0.1]} r={0.05} position={[0, 0.06, 0.28]}>{gloss("#0b1220", 0.1)}</Box>
      <Box size={[2.1, 0.16, 1.25]} r={0.07} position={[0, -0.38, 0]}>{gloss("#2f7bff")}</Box>
      <Box size={[2.1, 0.16, 1.1]} r={0.06} position={[0, -0.93, -0.1]}>{gloss("#1b3f8f")}</Box>
      {Array.from({ length: 7 }, (_, i) => (
        <group key={i} position={[(i - 3) * 0.325, 0.66, 0.2]} rotation-x={0.5}>
          <Box size={[0.325, 0.1, 0.9]} r={0.03}>{gloss(i % 2 ? "#ffffff" : "#2f9bff")}</Box>
          <mesh position={[0, -0.02, 0.43]} rotation-z={Math.PI / 2}>
            <cylinderGeometry args={[0.1, 0.1, 0.32, 20]} />
            {gloss(i % 2 ? "#ffffff" : "#2f9bff")}
          </mesh>
        </group>
      ))}
      <group ref={card}>
        <Box size={[1.05, 0.68, 0.06]} r={0.03}>{gloss("#ff7a2f", 0.18)}</Box>
        <Box size={[0.2, 0.15, 0.03]} r={0.01} position={[-0.3, 0.08, 0.035]}>{gloss("#ffe2a6", 0.25, 0.8)}</Box>
        <Box size={[0.7, 0.05, 0.02]} r={0.01} position={[-0.06, -0.18, 0.035]}>{gloss("#ffffff")}</Box>
      </group>
    </group>
  );
}

/** Filter and replay on one screen: the bars play back. */
export function Answers({ act }: { act: Act }) {
  const bars = useRef<(THREE.Mesh | null)[]>([]);
  useFrame(({ clock }) => {
    bars.current.forEach((b, i) => {
      if (!b) return;
      const h = [0.45, 0.8, 0.6, 1][i] * (1 - act.current) + act.current * (0.6 + 0.4 * Math.sin(clock.elapsedTime * 5 + i * 1.3));
      b.scale.y = h;
      b.position.y = -0.42 + (h * 0.62) / 2;
    });
  });
  const tri = useMemo(() => {
    const s = new THREE.Shape();
    s.moveTo(-0.12, -0.19);
    s.lineTo(0.2, 0);
    s.lineTo(-0.12, 0.19);
    s.closePath();
    return s;
  }, []);
  return (
    <group position-y={0.12}>
      <Box size={[2.3, 1.6, 0.18]} r={0.09}>{gloss("#e8e4ff")}</Box>
      <Box size={[2.1, 1.4, 0.06]} r={0.03} position-z={0.08}>{gloss("#150c33", 0.15)}</Box>
      <Box size={[1.5, 0.22, 0.12]} r={0.06} position={[-0.2, 0.46, 0.16]}>{gloss("#ffffff")}</Box>
      <mesh position={[0.78, 0.46, 0.18]}>
        <torusGeometry args={[0.1, 0.035, 12, 28]} />
        {gloss("#38bdf8")}
      </mesh>
      <Box size={[0.06, 0.16, 0.06]} r={0.03} position={[0.88, 0.34, 0.18]} rotation-z={0.75}>{gloss("#38bdf8")}</Box>
      <Cut shape={tri} depth={0.1} bevel={0.05} position={[-0.68, -0.1, 0.22]}>{gloss("#ff6a4d")}</Cut>
      {[0, 1, 2, 3].map((i) => (
        <mesh
          key={i}
          position={[-0.12 + i * 0.3, -0.1, 0.2]}
          ref={(m) => {
            bars.current[i] = m;
          }}
        >
          <boxGeometry args={[0.19, 0.62, 0.16]} />
          {gloss(["#8b5cf6", "#a78bfa", "#38bdf8", "#8b5cf6"][i])}
        </mesh>
      ))}
      <Box size={[0.3, 0.42, 0.14]} r={0.05} position={[0, -0.95, -0.04]}>{gloss("#cfc8f2")}</Box>
      <Box size={[1.05, 0.12, 0.6]} r={0.06} position={[0, -1.15, 0.05]}>{gloss("#e8e4ff")}</Box>
    </group>
  );
}

/** Each role sees its own part: the lock opens for you. */
export function Roles({ act }: { act: Act }) {
  const shackle = useRef<THREE.Group>(null);
  useFrame(() => {
    shackle.current!.position.y = 0.2 + act.current * 0.34;
    shackle.current!.rotation.y = act.current * 0.7;
  });
  const arch = useMemo(() => new THREE.TubeGeometry(new THREE.CatmullRomCurve3([[-0.5, -0.5], [-0.5, 0.25], [-0.36, 0.62], [0, 0.78], [0.36, 0.62], [0.5, 0.25], [0.5, -0.5]].map(([x, y]) => new THREE.Vector3(x, y, 0))), 48, 0.13, 20), []);
  return (
    <group position-y={-0.12}>
      <group position={[-0.5, 0, 0]}>
        <group ref={shackle}>
          <mesh geometry={arch} position-x={0.5}>{gloss("#dfe7ee", 0.18, 0.9)}</mesh>
        </group>
      </group>
      <Box size={[1.75, 1.4, 0.72]} r={0.22} position-y={-0.45}>{gloss("#16b77a", 0.16)}</Box>
      <mesh position={[0, -0.34, 0.36]} rotation-x={Math.PI / 2}>
        <cylinderGeometry args={[0.19, 0.19, 0.1, 32]} />
        {gloss("#053b27")}
      </mesh>
      <Box size={[0.15, 0.42, 0.1]} r={0.05} position={[0, -0.6, 0.36]}>{gloss("#053b27")}</Box>
    </group>
  );
}

/** A code that is checked before it goes live: the coins flip, the tick lands. */
function Coupon({ act }: { act: Act }) {
  const coins = useRef<THREE.Group>(null);
  const badge = useRef<THREE.Group>(null);
  useFrame(({ clock }) => {
    coins.current!.children.forEach((c, i) => {
      c.position.y = i * 0.16 + act.current * (0.14 * i + 0.08 * Math.sin(clock.elapsedTime * 5 + i));
      c.rotation.y = act.current * clock.elapsedTime * 2;
    });
    badge.current!.scale.setScalar(1 + act.current * 0.3);
    badge.current!.rotation.z = act.current * -0.25;
  });
  const ticket = useMemo(() => {
    const s = roundedShape(2.3, 1.25, 0.16);
    const hole = (x: number, y: number, r: number) => s.holes.push(new THREE.Path().absarc(x, y, r, 0, Math.PI * 2, true) as THREE.Path);
    [-0.45, -0.15, 0.15, 0.45].forEach((y) => hole(-0.55, y, 0.055));
    return s;
  }, []);
  const tickShape = useMemo(() => {
    const s = new THREE.Shape();
    ([[-0.2, 0.02], [-0.06, -0.15], [0.22, 0.15], [0.15, 0.22], [-0.06, -0.01], [-0.13, 0.09]] as const).forEach(([x, y], i) => (i ? s.lineTo(x, y) : s.moveTo(x, y)));
    s.closePath();
    return s;
  }, []);
  return (
    <group>
      <group rotation={[0, 0, 0.16]} position={[0, 0.3, 0]}>
        <Cut shape={ticket} depth={0.12} bevel={0.04}>{gloss("#ffb020")}</Cut>
        {[[0.08, 0.2], [0.72, -0.2]].map(([x, y]) => (
          <mesh key={x} position={[x, y, 0.12]}>
            <torusGeometry args={[0.13, 0.055, 14, 32]} />
            {gloss("#5b2a00")}
          </mesh>
        ))}
        <Box size={[0.1, 0.85, 0.1]} r={0.05} position={[0.4, 0, 0.12]} rotation-z={-0.75}>{gloss("#5b2a00")}</Box>
      </group>
      <group ref={coins} position={[-0.72, -0.95, 0.55]}>
        {[0, 1, 2, 3].map((i) => (
          <group key={i}>
            <mesh>
              <cylinderGeometry args={[0.42, 0.42, 0.13, 40]} />
              {gloss("#ffd24a", 0.2, 0.75)}
            </mesh>
          </group>
        ))}
      </group>
      <group ref={badge} position={[0.95, -0.55, 0.5]}>
        <mesh rotation-x={Math.PI / 2}>
          <cylinderGeometry args={[0.42, 0.42, 0.16, 40]} />
          {gloss("#22c55e")}
        </mesh>
        <Cut shape={tickShape} depth={0.06} bevel={0.02} position-z={0.12}>{gloss("#ffffff")}</Cut>
      </group>
    </group>
  );
}

const OBJECTS = [Shop, Answers, Roles, Coupon];
const REST = [[0.22, -0.5], [0.12, -0.42], [0.16, -0.5], [0.1, -0.35]];

function Slot({ index, host }: { index: number; host: RefObject<HTMLElement | null> }) {
  const g = useRef<THREE.Group>(null);
  const act = useRef(0);
  const st = useRef({ x: REST[index][0], y: REST[index][1], vx: 0, vy: 0, aim: [0, 0], over: false, held: false, px: 0, py: 0, box: null as null | { x: number; y: number; s: number } });
  const { size } = useThree();

  useEffect(() => {
    const el = host.current!;
    const card = el.querySelectorAll<HTMLElement>("[data-card]")[index];
    const slot = card.querySelector<HTMLElement>("[data-slot]")!;
    const o = st.current;
    // Layout position, unaffected by the card's own tilt.
    let x = slot.offsetWidth / 2, y = slot.offsetHeight / 2;
    for (let n: HTMLElement | null = slot; n && n !== el; n = n.offsetParent as HTMLElement | null) {
      x += n.offsetLeft;
      y += n.offsetTop;
    }
    o.box = { x, y, s: Math.min(slot.offsetWidth, slot.offsetHeight) };
    const move = (e: PointerEvent) => {
      const r = card.getBoundingClientRect();
      if (o.held) {
        o.vy += (e.clientX - o.px) * 0.05;
        o.vx += (e.clientY - o.py) * 0.05;
      }
      o.px = e.clientX;
      o.py = e.clientY;
      o.aim = [((e.clientX - r.left) / r.width - 0.5) * 2, ((e.clientY - r.top) / r.height - 0.5) * 2];
    };
    const enter = () => (o.over = true);
    const leave = () => (o.over = false);
    const down = (e: PointerEvent) => {
      o.held = true;
      o.over = true;
      o.px = e.clientX;
      o.py = e.clientY;
      if (e.pointerType === "mouse") e.preventDefault();
    };
    const up = () => (o.held = false);
    card.addEventListener("pointerenter", enter);
    card.addEventListener("pointerleave", leave);
    slot.addEventListener("pointerdown", down);
    addEventListener("pointermove", move, { passive: true });
    addEventListener("pointerup", up);
    addEventListener("pointercancel", up);
    return () => {
      card.removeEventListener("pointerenter", enter);
      card.removeEventListener("pointerleave", leave);
      slot.removeEventListener("pointerdown", down);
      removeEventListener("pointermove", move);
      removeEventListener("pointerup", up);
      removeEventListener("pointercancel", up);
    };
  }, [host, index, size]);

  useFrame(({ clock }, delta) => {
    const o = st.current;
    if (!o.box || !g.current) return;
    const dt = Math.min(delta, 1 / 30);
    // A phone has nothing to hover with, so the object nearest the middle plays.
    const touch = matchMedia("(hover: none)").matches;
    const r = touch ? host.current!.getBoundingClientRect().top + o.box.y : 0;
    const on = o.over || (touch && Math.abs(r - innerHeight * 0.4) < o.box.s * 0.9);
    act.current += ((on ? 1 : 0) - act.current) * (1 - Math.exp(-dt * 7));
    const ty = REST[index][1] + (o.over ? o.aim[0] * 0.5 : Math.sin(clock.elapsedTime * 0.7 + index) * 0.14);
    const tx = REST[index][0] + (o.over ? o.aim[1] * 0.3 : 0);
    if (!o.held) {
      // Come home the short way round after a spin.
      const turn = Math.PI * 2;
      const dy = ((((ty - o.y) % turn) + turn * 1.5) % turn) - turn / 2;
      const dx = ((((tx - o.x) % turn) + turn * 1.5) % turn) - turn / 2;
      o.vy += dy * 14 * dt;
      o.vx += dx * 14 * dt;
    }
    o.vy *= Math.exp(-3.4 * dt);
    o.vx *= Math.exp(-3.4 * dt);
    o.y += o.vy * dt;
    o.x += o.vx * dt;
    g.current.rotation.set(o.x, o.y, 0);
    g.current.position.set(o.box.x - size.width / 2, size.height / 2 - o.box.y + Math.sin(clock.elapsedTime + index * 2) * 4 + act.current * 6, 0);
    g.current.scale.setScalar((o.box.s / 3) * (1 + act.current * 0.1));
  });
  const Thing = OBJECTS[index];
  return (
    <group ref={g}>
      <Thing act={act} />
    </group>
  );
}

function Started({ onReady }: { onReady: () => void }) {
  const n = useRef(0);
  useFrame(() => {
    if (++n.current === 3) onReady();
  });
  return null;
}

/** One canvas over the four cards, one object in each card's empty corner. */
export default function CardObjects({ host, live, onReady, onLost }: { host: RefObject<HTMLElement | null>; live: boolean; onReady: () => void; onLost: () => void }) {
  const [warm, setWarm] = useState(false);
  const onWarm = useCallback(() => setWarm(true), []);
  return (
    <Canvas
      orthographic
      camera={{ position: [0, 0, 1000], near: 1, far: 2000, zoom: 1 }}
      dpr={[1, decidePerfLevel() === "low" ? 1.25 : 1.75]}
      frameloop={warm && live ? "always" : "never"}
      gl={{ antialias: true, alpha: true }}
      onCreated={(st) => {
        quietGL(st);
        st.gl.domElement.addEventListener("webglcontextlost", onLost);
      }}
      style={{ pointerEvents: "none" }}
    >
      <Studio />
      <directionalLight position={[-300, 600, 700]} intensity={2.4} />
      <directionalLight position={[500, -100, 400]} intensity={0.8} color="#9fc6ff" />
      {OBJECTS.map((_, i) => (
        <Slot key={i} index={i} host={host} />
      ))}
      <Started onReady={onReady} />
      <Pace />
      <Warm onWarm={onWarm} />
    </Canvas>
  );
}
