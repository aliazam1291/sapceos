"use client";

import { Canvas, useFrame, useThree } from "@react-three/fiber";
import { useCallback, useEffect, useMemo, useRef, useState, type RefObject } from "react";
import * as THREE from "three";
import type { Panel, Ring } from "@/content/rings";
import { quietGL } from "@/lib/gl";
import { decidePerfLevel } from "@/lib/perf";
import { Pace, Warm } from "./parts";

/*
 * Four curved rings of work around one man. Seen from straight above, the
 * rings frame the headline; scrolling brings the camera down in a curve until
 * it stands inside them, then lifts it one ring at a time.
 */
const R = 6;
const H = 2.6;
const STEP = 2.84;
const PER = 9;
const ARC = (Math.PI * 2) / PER;
const TOP = 23;
/** How much of the scroll is the way down; the rest visits the rings. */
export const DOWN = 0.4;

export type Hover = { ring: number; panel: number } | null;
type Props = { host: RefObject<HTMLElement | null>; rings: Ring[]; onHover: (h: Hover) => void; onOpen: (h: NonNullable<Hover>) => void; onRing: (i: number) => void };

const clamp = (x: number, a = 0, b = 1) => Math.min(b, Math.max(a, x));
const ease = (x: number, a = 0, b = 1) => {
  const t = clamp((x - a) / (b - a));
  return t * t * (3 - 2 * t);
};

/** A sheet bent round the inside of a ring; its picture reads from the middle. */
const bent = (() => {
  const w = ARC - 0.055, n = 14;
  const g = new THREE.PlaneGeometry(1, H, n, 1);
  const p = g.attributes.position;
  for (let i = 0; i < p.count; i++) {
    const a = p.getX(i) * w;
    p.setXYZ(i, Math.sin(a) * R, p.getY(i), -Math.cos(a) * R);
  }
  g.computeBoundingSphere();
  return g;
})();

const panelVert = `varying vec2 vUv; void main(){ vUv = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }`;
const panelFrag = `
  uniform sampler2D map; uniform float uShow, uLight, uOver; varying vec2 vUv;
  void main(){
    vec2 s = vec2(1.52, 1.0), p = (vUv - 0.5) * s, q = abs(p) - s * 0.5 + 0.045;
    float d = length(max(q, 0.0)) + min(max(q.x, q.y), 0.0) - 0.045;
    float aa = fwidth(d);
    float a = (1.0 - smoothstep(-aa, aa, d)) * uShow;
    if (a < 0.01) discard;
    vec3 c = texture2D(map, vUv).rgb * uLight;
    float rim = smoothstep(-0.016, -0.004, d);
    c = mix(c, mix(vec3(0.16, 0.2, 0.42), vec3(1.0), uOver), rim * mix(0.5, 1.0, uOver));
    gl_FragColor = vec4(c, a);
    #include <colorspace_fragment>
  }`;

const groundVert = `varying vec3 vP; void main(){ vec4 w = modelMatrix * vec4(position, 1.0); vP = w.xyz; gl_Position = projectionMatrix * viewMatrix * w; }`;
const groundFrag = `
  uniform float uTime, uDown; varying vec3 vP;
  float h21(vec2 p){ p = fract(p * vec2(123.34, 456.21)); p += dot(p, p + 45.32); return fract(p.x * p.y); }
  float noise(vec2 p){ vec2 i = floor(p), f = fract(p); f = f*f*(3.0-2.0*f); return mix(mix(h21(i), h21(i+vec2(1,0)), f.x), mix(h21(i+vec2(0,1)), h21(i+vec2(1,1)), f.x), f.y); }
  vec3 sky(vec3 d){
    float back = smoothstep(-0.4, 1.0, -d.z);
    float glow = exp(-abs(d.y - 0.02) * 3.6);
    vec3 c = mix(vec3(0.008, 0.012, 0.035), vec3(0.05, 0.08, 0.3), glow);
    return c + vec3(0.12, 0.24, 0.8) * glow * back * back;
  }
  void main(){
    vec3 d = normalize(vP - cameraPosition);
    vec3 c = sky(d);
    if (vP.y < 0.0) {
      float r = length(vP.xz);
      float wave = pow(0.5 + 0.5 * sin(r * 0.85 - uTime * 0.9), 3.0);
      // From above, light travels out from under the rings.
      vec3 up = mix(vec3(0.012, 0.018, 0.05), vec3(0.16, 0.27, 0.95), (0.18 + 0.6 * wave) * exp(-pow((r - 9.0) / 7.0, 2.0)));
      up *= smoothstep(2.0, 7.5, r) * 0.9 + 0.1;
      // From inside, it is ground lit from behind.
      float n = uDown > 0.0 ? noise(vP.xz * 1.6) * 0.5 + noise(vP.xz * 5.0) * 0.3 + noise(vP.xz * 14.0) * 0.2 : 0.0;
      vec3 low = vec3(0.0);
      if (uDown > 0.0) low = vec3(0.07, 0.13, 0.62) * (0.3 + n) * (1.0 + 0.5 * wave) * smoothstep(7.0, -7.0, vP.z);
      c = mix(mix(up, low, uDown), c, smoothstep(12.0, 46.0, r) * uDown);
    }
    c += (h21(gl_FragCoord.xy + fract(uTime) * 61.0) - 0.5) * 0.02;
    // The colours above are written as they look on screen.
    gl_FragColor = vec4(pow(max(c, 0.0), vec3(2.2)), 1.0);
    #include <colorspace_fragment>
  }`;

// His character, helmet on. The pointer opens a window in the helmet.
const manFrag = `
  uniform sampler2D uMask, uFace; uniform vec2 uAt; uniform float uShow, uPeek; varying vec2 vUv;
  void main(){
    vec4 m = texture2D(uMask, vUv), f = texture2D(uFace, vUv);
    float w = 1.0 - smoothstep(0.24, 0.31, length((vUv - uAt) * vec2(0.914, 1.0)));
    vec4 c = mix(m, f, w * uPeek);
    float teal = clamp((min(c.g, c.b) - c.r) * 2.2, 0.0, 1.0);
    c.rgb = mix(c.rgb, vec3(c.r * 0.5 + 0.12, c.g * 0.5, c.b * 1.25), teal);
    float a = c.a * uShow * smoothstep(0.0, 0.2, vUv.y);
    if (a < 0.01) discard;
    gl_FragColor = vec4(c.rgb * 1.08, a);
    #include <colorspace_fragment>
  }`;

/** A panel for work with no picture: its name or its number, set large. */
function draw(p: Panel, i: number, sans: string) {
  const c = document.createElement("canvas");
  c.width = 640;
  c.height = 424;
  const g = c.getContext("2d")!;
  const [bg, fg] = [["#2f4dff", "#ffffff"], ["#eef0fb", "#0a1030"], ["#10162e", "#ffffff"]][i % 3];
  g.fillStyle = bg;
  g.fillRect(0, 0, 640, 424);
  g.fillStyle = fg;
  g.font = `500 25px ${sans}`;
  g.fillText(p.big === p.title ? p.kind : p.title, 38, 62);
  const words = p.big!.split(" ");
  let size = p.big === p.title ? 84 : 176;
  g.font = `600 ${size}px ${sans}`;
  const wide = Math.max(...words.map((w) => g.measureText(w).width));
  if (wide > 560) size *= 560 / wide;
  g.font = `600 ${size}px ${sans}`;
  g.letterSpacing = `${-size * 0.045}px`;
  const lines: string[] = [];
  for (const w of words) {
    const last = lines[lines.length - 1];
    if (last && g.measureText(`${last} ${w}`).width < 570) lines[lines.length - 1] = `${last} ${w}`;
    else lines.push(w);
  }
  lines.forEach((l, n) => g.fillText(l, 34, 384 - (lines.length - 1 - n) * size * 0.94));
  return c;
}

function World({ host, rings, onHover, onOpen, onRing, onReady }: Props & { onReady: () => void }) {
  const gl = useThree((s) => s.gl);
  const groups = useRef<(THREE.Group | null)[]>([]);
  const meshes = useRef<(THREE.Mesh | null)[]>([]);
  const man = useRef<THREE.Mesh>(null);
  const dome = useRef<THREE.Mesh>(null);
  const dust = useRef<THREE.Points>(null);
  const st = useRef({
    p: 0, t: 0, frames: 0, ring: -1, hover: -1, held: -1, heldPanel: -1, moved: 0, last: 0, lx: 0, ly: 0,
    spin: rings.map((_, i) => ({ a: i * 0.35, v: (i % 2 ? -1 : 1) * 1.6 })),
    x: 0, y: 0, peek: 0,
  });

  const mats = useMemo(
    () => rings.flatMap((r) => r.panels.map(() => new THREE.ShaderMaterial({ vertexShader: panelVert, fragmentShader: panelFrag, transparent: true, side: THREE.DoubleSide, uniforms: { map: { value: null }, uShow: { value: 0 }, uLight: { value: 0.8 }, uOver: { value: 0 } } }))),
    [rings],
  );
  const groundMat = useMemo(() => new THREE.ShaderMaterial({ vertexShader: groundVert, fragmentShader: groundFrag, side: THREE.DoubleSide, depthWrite: false, uniforms: { uTime: { value: 0 }, uDown: { value: 0 } } }), []);
  const manMat = useMemo(() => new THREE.ShaderMaterial({ vertexShader: panelVert, fragmentShader: manFrag, transparent: true, depthWrite: false, uniforms: { uMask: { value: null }, uFace: { value: null }, uAt: { value: new THREE.Vector2(0.5, 0.65) }, uShow: { value: 0 }, uPeek: { value: 0 } } }), []);
  const specks = useMemo(() => {
    const g = new THREE.BufferGeometry();
    g.setAttribute("position", new THREE.BufferAttribute(Float32Array.from({ length: 540 }, (_, i) => (i % 3 === 1 ? Math.random() * 12 : (Math.random() - 0.5) * 11)), 3));
    return g;
  }, []);

  // Pictures arrive one at a time and go to the graphics chip between frames.
  useEffect(() => {
    let live = true;
    const made: THREE.Texture[] = [];
    const loader = new THREE.ImageBitmapLoader();
    loader.setOptions({ imageOrientation: "flipY", premultiplyAlpha: "none" });
    const put = (t: THREE.Texture) => {
      if (!live) return t.dispose();
      t.colorSpace = THREE.SRGBColorSpace;
      t.anisotropy = 4;
      t.needsUpdate = true;
      made.push(t);
      gl.initTexture(t);
    };
    const picture = async (src: string) => {
      const t = new THREE.Texture(await loader.loadAsync(src));
      t.flipY = false;
      put(t);
      return t;
    };
    const panels = rings.flatMap((r) => r.panels);
    const sans = getComputedStyle(document.body).fontFamily;
    let next = 0;
    const work = async () => {
      while (live && next < panels.length) {
        const i = next++, p = panels[i];
        try {
          const t = p.img ? await picture(p.img) : new THREE.CanvasTexture(draw(p, i, sans));
          if (!p.img) put(t);
          if (live) mats[i].uniforms.map.value = t;
        } catch {
          // A picture that fails to load leaves its place empty.
        }
      }
    };
    document.fonts.ready.then(() => Promise.all([work(), work(), work(), work()])).then(async () => {
      if (!live) return;
      const [a, b] = await Promise.all([picture("/rings/ali-masked.webp"), picture("/rings/ali-astronaut.webp")]);
      manMat.uniforms.uMask.value = a;
      manMat.uniforms.uFace.value = b;
    }).catch(() => null);
    return () => {
      live = false;
      made.forEach((t) => t.dispose());
    };
  }, [gl, rings, mats, manMat]);
  useEffect(() => () => void [...mats, groundMat, manMat, specks].forEach((d) => d.dispose()), [mats, groundMat, manMat, specks]);

  // Dragging a ring spins that ring; letting go leaves it spinning.
  useEffect(() => {
    const el = host.current!;
    const turn = (e: PointerEvent) => {
      const b = el.querySelector("canvas")!.getBoundingClientRect();
      return st.current.p < DOWN * 0.5 ? Math.atan2(e.clientY - b.top - b.height / 2, e.clientX - b.left - b.width / 2) : e.clientX / b.width;
    };
    const move = (e: PointerEvent) => {
      const s = st.current;
      if (s.held < 0) return;
      s.moved += Math.abs(e.clientX - s.lx) + Math.abs(e.clientY - s.ly);
      s.lx = e.clientX;
      s.ly = e.clientY;
      const now = turn(e);
      let d = now - s.last;
      if (s.p < DOWN * 0.5) d = -Math.atan2(Math.sin(d), Math.cos(d));
      else d *= -1.9;
      s.last = now;
      if (s.moved < 6) return;
      s.spin[s.held].a += d;
      s.spin[s.held].v = clamp(d * 60, -5, 5) * 0.5 + s.spin[s.held].v * 0.5;
    };
    const up = () => {
      const s = st.current;
      if (s.held >= 0 && s.moved < 6) onOpen({ ring: Math.floor(s.heldPanel / PER), panel: s.heldPanel % PER });
      s.held = -1;
    };
    const drop = () => (st.current.held = -1);
    const down = (e: PointerEvent) => {
      const s = st.current;
      if (s.held < 0) return;
      s.last = turn(e);
    };
    el.addEventListener("pointerdown", down);
    addEventListener("pointermove", move);
    addEventListener("pointerup", up);
    addEventListener("pointercancel", drop);
    return () => {
      el.removeEventListener("pointerdown", down);
      removeEventListener("pointermove", move);
      removeEventListener("pointerup", up);
      removeEventListener("pointercancel", drop);
    };
  }, [host, onOpen]);

  useFrame((state, delta) => {
    const dt = Math.min(delta, 1 / 24);
    const s = st.current;
    const k = (rate: number) => 1 - Math.exp(-dt * rate);
    const box = host.current!.getBoundingClientRect();
    const want = clamp(-box.top / Math.max(1, box.height - innerHeight));
    s.p += (want - s.p) * k(5);
    s.t += dt;
    s.x += (state.pointer.x - s.x) * k(3);
    s.y += (state.pointer.y - s.y) * k(3);

    // The camera: down in a curve, then up the rings, resting at each.
    const a = ease(s.p, 0, DOWN);
    const along = clamp((s.p - DOWN - 0.03) / (1 - DOWN - 0.06)) * (rings.length - 1);
    const level = Math.floor(along) + ease(along % 1, 0.3, 0.7);
    const wide = state.size.width / state.size.height;
    const cam = state.camera as THREE.PerspectiveCamera;
    // On a narrow screen the camera starts higher, so the whole ring fits.
    const top = 11.3 + (TOP - 11.3) * Math.max(1, 0.94 / wide);
    const end = 0.95 + level * STEP;
    cam.position.set(s.x * 0.5 * a, top + (end - top) * (1 - Math.pow(1 - a, 1.7)), 4.5 * ease(a, 0.35, 1) + 0.001);
    cam.rotation.set(-Math.PI / 2 + (Math.PI / 2 + 0.03) * ease(a, 0.3, 1) + s.y * 0.04 * a, -s.x * 0.09 * a, 0, "YXZ");
    const ringNow = a > 0.93 ? Math.round(level) : -1;
    if (ringNow !== s.ring) onRing((s.ring = ringNow));

    // The rings come in turning fast and settle, two each way.
    const overRing = s.hover < 0 ? -1 : Math.floor(s.hover / PER);
    s.spin.forEach((r, i) => {
      const calm = (i % 2 ? -1 : 1) * (overRing === i ? 0.004 : 0.05) * (1 - 0.35 * a);
      if (s.held !== i) {
        r.v += (calm - r.v) * k(1.5);
        r.a += r.v * dt;
      }
      groups.current[i]!.rotation.y = r.a;
    });
    mats.forEach((m, i) => {
      const u = m.uniforms;
      const ring = Math.floor(i / PER);
      const on = u.map.value && s.t > 0.15 + (i % PER) * 0.07 + (3 - ring) * 0.12 ? 1 : 0;
      u.uShow.value += (on - u.uShow.value) * k(3);
      const over = s.hover === i;
      const light = over ? 1 : s.hover >= 0 ? 0.34 : ringNow >= 0 && ringNow !== ring ? (ring < ringNow ? 0.16 : 0.42) : 0.92;
      u.uLight.value += (light - u.uLight.value) * k(6);
      u.uOver.value += ((over ? 1 : 0) - u.uOver.value) * k(9);
      const mesh = meshes.current[i]!;
      mesh.visible = !!u.map.value;
      mesh.position.y = -(1 - u.uShow.value) * 1.6;
      mesh.scale.setScalar(1 - u.uOver.value * 0.05);
    });
    // From above the ground fills the view; the sky behind it is not drawn.
    dome.current!.visible = a > 0.15;
    groundMat.uniforms.uTime.value = s.t;
    groundMat.uniforms.uDown.value = ease(a, 0.35, 0.95);

    const m = man.current!;
    const u = manMat.uniforms;
    m.visible = a > 0.4 && !!u.uFace.value;
    u.uShow.value = ease(a, 0.55, 0.9);
    u.uPeek.value += (s.peek - u.uPeek.value) * k(7);
    const size = Math.min(1, wide / 1.05);
    m.scale.setScalar(size * 2.05);
    m.position.set(-s.x * 0.12, -1.12 + size * 1.0 + (1 - size) * 1.5 + Math.sin(s.t * 1.3) * 0.015, 1.1);
    m.rotation.y = s.x * 0.16;
    dust.current!.rotation.y = s.t * 0.02;
    dust.current!.position.y = (s.t * 0.05) % 1;
    if (++s.frames === 3) onReady();
  });

  const point = (i: number) => {
    const s = st.current;
    if (s.hover === i) return;
    s.hover = i;
    host.current!.style.cursor = i < 0 ? "" : "pointer";
    onHover(i < 0 ? null : { ring: Math.floor(i / PER), panel: i % PER });
  };

  return (
    <>
      <mesh ref={dome} material={groundMat} renderOrder={-2}>
        <sphereGeometry args={[70, 24, 16]} />
      </mesh>
      <mesh material={groundMat} rotation-x={-Math.PI / 2} position-y={-0.35} renderOrder={-1}>
        <circleGeometry args={[68, 48]} />
      </mesh>
      {rings.map((r, ri) => (
        <group key={r.id} ref={(n) => void (groups.current[ri] = n)} position-y={H / 2 + ri * STEP}>
          {r.panels.map((p, pi) => {
            const i = ri * PER + pi;
            return (
              <group key={p.id} rotation-y={-pi * ARC}>
                <mesh
                  ref={(n) => void (meshes.current[i] = n)}
                  geometry={bent}
                  material={mats[i]}
                  onPointerMove={(e) => {
                    e.stopPropagation();
                    if (st.current.held < 0) point(i);
                  }}
                  onPointerOut={() => st.current.hover === i && point(-1)}
                  onPointerDown={(e) => {
                    e.stopPropagation();
                    const s = st.current;
                    Object.assign(s, { held: ri, heldPanel: i, moved: 0, lx: e.nativeEvent.clientX, ly: e.nativeEvent.clientY });
                  }}
                />
              </group>
            );
          })}
        </group>
      ))}
      <mesh
        ref={man}
        material={manMat}
        visible={false}
        renderOrder={5}
        onPointerMove={(e) => {
          // Only his outline counts, not the corners of his picture.
          if (!e.uv || Math.abs(e.uv.x - 0.5) > (e.uv.y > 0.5 ? 0.27 : 0.44)) return void (st.current.peek = 0);
          e.stopPropagation();
          point(-1);
          st.current.peek = 1;
          (manMat.uniforms.uAt.value as THREE.Vector2).copy(e.uv);
        }}
        onPointerOut={() => void (st.current.peek = 0)}
      >
        <planeGeometry args={[0.914, 1]} />
      </mesh>
      <points ref={dust} geometry={specks}>
        <pointsMaterial size={0.022} color="#9db0ff" transparent opacity={0.7} depthWrite={false} />
      </points>
    </>
  );
}

export default function RingsScene({ live, onLive, onLost, ...world }: Props & { live: boolean; onLive: () => void; onLost: () => void }) {
  const [warm, setWarm] = useState(false);
  const onWarm = useCallback(() => setWarm(true), []);
  return (
    <Canvas
      flat
      camera={{ fov: 62, near: 0.1, far: 120, position: [0, TOP, 0.001], rotation: [-Math.PI / 2, 0, 0] }}
      dpr={[1, decidePerfLevel() === "low" ? 1.25 : 1.75]}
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
