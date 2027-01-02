"use client";

import { Canvas, useFrame, useThree } from "@react-three/fiber";
import { usePathname, useRouter } from "next/navigation";
import { useCallback, useEffect, useImperativeHandle, useMemo, useRef, useState, type Ref, type RefObject } from "react";
import * as THREE from "three";
import { jetGeometry, jetMaterial, SKY, TONE } from "@/components/fly/jet";
import { Pace, Warm } from "@/components/play/parts";
import { usePlay } from "@/components/play/usePlay";
import { placeOf, places } from "@/content/places";
import { quietGL } from "@/lib/gl";
import { decidePerfLevel } from "@/lib/perf";
import { allSeen, PAINT, useSeen } from "@/lib/seen";
import styles from "./world.module.scss";

const { damp, clamp, smoothstep, degToRad } = THREE.MathUtils;
const TAKES = 1.5;

/** On the ball of radius 1, before it is turned. */
const spot = ([lat, lon]: [number, number], r = 1) => new THREE.Vector3(Math.cos(degToRad(lat)) * Math.sin(degToRad(lon)) * r, Math.sin(degToRad(lat)) * r, Math.cos(degToRad(lat)) * Math.cos(degToRad(lon)) * r);
const spots = places.map((p) => spot(p.at));
const between = (a: THREE.Vector3, b: THREE.Vector3, t: number, out: THREE.Vector3) => {
  const w = Math.acos(clamp(a.dot(b), -1, 1));
  if (w < 0.0001) return out.copy(a);
  return out.copy(a).multiplyScalar(Math.sin((1 - t) * w) / Math.sin(w)).addScaledVector(b, Math.sin(t * w) / Math.sin(w));
};
/** How high it climbs on a trip that long. */
const lift = (t: number, a: THREE.Vector3, b: THREE.Vector3) => 1.045 + Math.sin(Math.PI * t) * 0.16 * Math.min(1, a.angleTo(b));

const NOISE = `
  float hash(vec3 p){ p = fract(p * 0.3183099 + 0.1); p *= 17.0; return fract(p.x * p.y * p.z * (p.x + p.y + p.z)); }
  float noise(vec3 x){ vec3 i = floor(x), f = fract(x); f = f * f * (3.0 - 2.0 * f);
    return mix(mix(mix(hash(i), hash(i + vec3(1,0,0)), f.x), mix(hash(i + vec3(0,1,0)), hash(i + vec3(1,1,0)), f.x), f.y), mix(mix(hash(i + vec3(0,0,1)), hash(i + vec3(1,0,1)), f.x), mix(hash(i + vec3(0,1,1)), hash(i + vec3(1,1,1)), f.x), f.y), f.z); }
  float heap(vec3 p){ float a = 0.5, s = 0.0; for (int i = 0; i < 5; i++) { s += a * noise(p); p = p * 2.07 + 3.1; a *= 0.5; } return s; }`;
const ball = () =>
  new THREE.ShaderMaterial({
    uniforms: { uTime: { value: 0 } },
    vertexShader: "varying vec3 vO, vN, vV; void main(){ vO = position; vec4 w = modelMatrix * vec4(position, 1.0); vN = mat3(modelMatrix) * normal; vV = cameraPosition - w.xyz; gl_Position = projectionMatrix * viewMatrix * w; }",
    fragmentShader: `varying vec3 vO, vN, vV; uniform float uTime; ${SKY} ${NOISE}
      const vec3 L = vec3(0.78, 0.36, 0.52);
      void main(){
        vec3 o = normalize(vO), n = normalize(vN), v = normalize(vV);
        float land = heap(o * 2.3 + 1.7), rough = heap(o * 9.0), coast = smoothstep(0.515, 0.535, land + (rough - 0.5) * 0.1);
        float bump = heap(o * 9.0 + L * 0.12) - rough;
        float high = smoothstep(0.53, 0.7, land + (rough - 0.5) * 0.24), snow = smoothstep(0.62, 0.72, abs(o.y) * 0.72 + high * 0.34 + (rough - 0.5) * 0.3);
        vec3 ground = mix(mix(vec3(0.05, 0.085, 0.05), vec3(0.19, 0.12, 0.07), smoothstep(0.35, 0.65, rough)), vec3(0.7, 0.76, 0.88), snow);
        float day = dot(n, L), lit = smoothstep(-0.12, 0.35, day) * (0.25 + max(day, 0.0)) * (1.0 - coast * bump * 3.2);
        vec3 c = mix(mix(vec3(0.008, 0.03, 0.13), vec3(0.015, 0.1, 0.24), smoothstep(0.46, 0.52, land)), ground, coast) * 1.5;
        c += (1.0 - coast) * vec3(1.0, 0.72, 0.45) * pow(max(dot(n, normalize(L + v)), 0.0), 180.0) * 0.28 * step(0.0, day);
        vec3 wind = o + vec3(uTime * 0.006, 0.0, 0.0);
        float swirl = heap(wind * 3.0), cloud = smoothstep(0.5, 0.74, heap(wind * vec3(3.2, 6.0, 3.2) + swirl * 1.6));
        c = mix(c, vec3(0.95, 0.93, 0.95), cloud * 0.85);
        vec3 warm = mix(vec3(1.5, 0.55, 0.25), vec3(1.3, 1.22, 1.12), smoothstep(0.0, 0.42, day));
        c = c * (warm * lit + vec3(0.02, 0.035, 0.1));
        // Lights come on where people live, once the sun has gone.
        c += coast * (1.0 - snow) * (1.0 - cloud) * smoothstep(0.05, -0.25, day) * smoothstep(0.66, 0.8, noise(o * 55.0) * 0.55 + rough * 0.7) * vec3(1.5, 0.75, 0.28);
        float rim = pow(1.0 - max(dot(n, v), 0.0), 3.0);
        c += vec3(0.12, 0.34, 1.0) * rim * (0.25 + 1.5 * smoothstep(-0.3, 0.5, day));
        ${TONE}
      }`,
  });
const halo = () =>
  new THREE.ShaderMaterial({
    transparent: true, depthWrite: false, side: THREE.BackSide, blending: THREE.AdditiveBlending,
    vertexShader: "varying vec3 vN, vV; void main(){ vec4 w = modelMatrix * vec4(position, 1.0); vN = mat3(modelMatrix) * normal; vV = cameraPosition - w.xyz; gl_Position = projectionMatrix * viewMatrix * w; }",
    fragmentShader: "varying vec3 vN, vV; void main(){ vec3 n = normalize(vN); float e = max(dot(-n, normalize(vV)), 0.0), day = smoothstep(-0.7, 0.6, dot(n, vec3(0.78, 0.36, 0.52))); float a = clamp(pow(e * 1.9, 3.0) * (0.22 + day * 0.8), 0.0, 1.0); gl_FragColor = vec4(mix(vec3(0.16, 0.26, 0.9), vec3(0.5, 0.68, 1.0), day), a); }",
  });
/** A light standing on the ground. */
const beam = () =>
  new THREE.ShaderMaterial({
    transparent: true, depthWrite: false, side: THREE.DoubleSide, blending: THREE.AdditiveBlending,
    uniforms: { uColor: { value: new THREE.Color("#9fb2ff") }, uOn: { value: 0 } },
    vertexShader: "varying vec2 vU; void main(){ vU = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }",
    fragmentShader: "varying vec2 vU; uniform vec3 uColor; uniform float uOn; void main(){ gl_FragColor = vec4(uColor * 1.2, min(pow(1.0 - vU.y, 1.7) * (0.75 + uOn * 1.3), 1.0)); }",
  });

export type GlobeHandle = { point: (href: string | null) => void; go: (href: string) => boolean };
type Ride = { from: number; to: number; t: number };
type Shared = { want: number | null; ride: Ride | null; here: number; labels: (HTMLElement | null)[]; zoom: number };

function World({ shared, seen, onReady, onLand }: { shared: RefObject<Shared>; seen: string[]; onReady: () => void; onLand: (to: number) => void }) {
  const { gl, size, camera } = useThree();
  const kit = useMemo(
    () => ({
      round: new THREE.SphereGeometry(1, 96, 64), ground: ball(), air: halo(), pole: new THREE.CylinderGeometry(0.004, 0.011, 1, 16, 1, true).translate(0, 0.5, 0), tip: new THREE.SphereGeometry(0.013, 20, 14),
      beams: places.map(beam), tips: places.map(() => new THREE.MeshBasicMaterial({ color: "#dfe6ff", toneMapped: false })), dot: new THREE.SphereGeometry(0.0042, 8, 6), trail: new THREE.MeshBasicMaterial({ color: "#ffb08a", toneMapped: false }), plan: new THREE.MeshBasicMaterial({ color: "#a9b9ff", toneMapped: false }),
      jet: jetGeometry(), paint: jetMaterial(allSeen() ? PAINT.gold : PAINT.usual, "#0b49d9"),
      stars: new THREE.BufferGeometry().setAttribute("position", new THREE.Float32BufferAttribute(Array.from({ length: 900 }, (_, i) => { const a = i * 2.399963, y = 1 - ((i + 0.5) / 900) * 2, r = Math.sqrt(1 - y * y); return [Math.cos(a) * r * 30, y * 30, Math.sin(a) * r * 30]; }).flat().map((v, i) => v + Math.sin(i * 78.233) * 1.6), 3)),
      night: new THREE.PointsMaterial({ color: "#cfd8ff", size: 1.6, sizeAttenuation: false, transparent: true, opacity: 0.7 }),
    }),
    [],
  );
  useEffect(() => () => Object.values(kit).flat().forEach((x) => x !== kit.jet && x.dispose()), [kit]);
  const globe = useRef<THREE.Group>(null), jet = useRef<THREE.Group>(null), plan = useRef<THREE.InstancedMesh>(null), trail = useRef<THREE.InstancedMesh>(null), rings = useRef<(THREE.Group | null)[]>([]);
  const home = places[shared.current.here].at;
  const g = useRef({ t: 0, frames: 0, yaw: -degToRad(home[1]) + 0.9, tilt: 0.1, vy: 0, vt: 0, held: false, free: -9, planned: -2, far: 3.9, a: new THREE.Vector3(), b: new THREE.Vector3(), m: new THREE.Matrix4(), o: new THREE.Object3D() });

  // Turned by hand, and it keeps turning.
  useEffect(() => {
    const el = gl.domElement, s = g.current;
    let x = 0, y = 0;
    const down = (e: PointerEvent) => { s.held = true; x = e.clientX; y = e.clientY; s.vy = s.vt = 0; shared.current.want = null; };
    const move = (e: PointerEvent) => {
      if (!s.held) return;
      const k = 2.6 / el.clientHeight;
      s.vy = (e.clientX - x) * k * 60 * 0.5 + s.vy * 0.5;
      s.vt = (e.clientY - y) * k * 60 * 0.5 + s.vt * 0.5;
      s.yaw += (e.clientX - x) * k;
      if (e.pointerType === "mouse") s.tilt = clamp(s.tilt + (e.clientY - y) * k, -1, 1);
      x = e.clientX; y = e.clientY;
    };
    const up = () => { if (s.held) s.free = s.t; s.held = false; };
    el.addEventListener("pointerdown", down);
    addEventListener("pointermove", move);
    addEventListener("pointerup", up);
    addEventListener("pointercancel", up);
    return () => { el.removeEventListener("pointerdown", down); removeEventListener("pointermove", move); removeEventListener("pointerup", up); removeEventListener("pointercancel", up); };
  }, [gl, shared]);

  // Dots along the trips already made.
  useEffect(() => {
    const s = g.current, mesh = trail.current!;
    let n = 0;
    for (let k = 1; k < seen.length; k++) {
      const a = spots[places.findIndex((p) => p.href === seen[k - 1])], b = spots[places.findIndex((p) => p.href === seen[k])], many = Math.ceil(a.angleTo(b) * 24);
      for (let i = 1; i < many && n < 900; i++) { s.o.position.copy(between(a, b, i / many, s.a)).multiplyScalar(lift(i / many, a, b) - 0.035); s.o.scale.setScalar(0.8); s.o.updateMatrix(); mesh.setMatrixAt(n++, s.o.matrix); }
    }
    mesh.count = n;
    mesh.instanceMatrix.needsUpdate = true;
    places.forEach((p, i) => {
      const been = seen.includes(p.href);
      kit.beams[i].uniforms.uColor.value.set(been ? "#ff8a4c" : "#8ea2ff");
      kit.tips[i].color.set(been ? "#ff9a5c" : "#dfe6ff");
    });
  }, [seen, kit]);

  useFrame((_, raw) => {
    const s = g.current, dt = Math.min(raw, 0.05), sh = shared.current, tall = size.width / size.height < 0.9;
    s.t += dt;
    const ride = sh.ride;
    if (ride) {
      ride.t += dt / TAKES;
      if (ride.t >= 1) { sh.ride = null; sh.here = ride.to; onLand(ride.to); }
    }
    const k = ride ? smoothstep(ride.t, 0, 1) : 0, aim = ride ? null : sh.want;
    if (ride || aim !== null) {
      const at = ride ? between(spots[ride.from], spots[ride.to], k, s.a) : s.a.copy(spots[aim!]);
      const yaw = -Math.atan2(at.x, at.z), tilt = Math.asin(at.y) * 0.8, turn = Math.atan2(Math.sin(yaw - s.yaw), Math.cos(yaw - s.yaw));
      s.yaw += turn * (1 - Math.exp(-dt * (ride ? 7 : 3.6)));
      s.tilt = damp(s.tilt, tilt, ride ? 7 : 3.6, dt);
      s.vy = s.vt = 0;
    } else if (!s.held) {
      const rest = s.t - s.free > 2.5 ? -0.07 : 0;
      s.vy = damp(s.vy, rest, 1.8, dt);
      s.vt = damp(s.vt, 0, 2.5, dt);
      s.yaw += s.vy * dt;
      s.tilt = clamp(damp(s.tilt + s.vt * dt, 0.22, rest ? 0.4 : 0, dt), -1, 1);
    }
    globe.current!.rotation.set(s.tilt, s.yaw, 0);
    s.far = damp(s.far, ride ? 3.9 - Math.sin(Math.min(1, ride.t * 1.05) * Math.PI) * 0.25 - smoothstep(ride.t, 0.62, 1) * 1.75 : 3.9, 6, dt);
    camera.position.set(0, 0, s.far * (tall ? Math.max(1, (0.95 * size.height) / size.width) : 1));
    camera.lookAt(0, 0, 0);
    globe.current!.updateMatrixWorld();
    kit.ground.uniforms.uTime.value = s.t;

    // The jet: parked over where you are, or on its way.
    const a = spots[ride ? ride.from : sh.here], b = spots[ride ? ride.to : aim ?? (sh.here + 1) % places.length];
    const spin = s.t * 0.55, up = s.b;
    if (ride) {
      between(a, b, k, s.a).multiplyScalar(lift(k, a, b) + 0.02);
      up.copy(s.a).normalize();
      const on = between(a, b, Math.min(1, k + 0.01), new THREE.Vector3()).multiplyScalar(lift(Math.min(1, k + 0.01), a, b) + 0.02);
      if (k < 0.985) jet.current!.quaternion.setFromRotationMatrix(s.m.lookAt(s.a, on, up));
    } else {
      // Round and round, banked in.
      const e = new THREE.Vector3().crossVectors(a, new THREE.Vector3(0, 1, 0)).normalize(), f = new THREE.Vector3().crossVectors(a, e), R = 0.1;
      s.a.copy(a).multiplyScalar(1.13).addScaledVector(e, Math.cos(spin) * R).addScaledVector(f, Math.sin(spin) * R);
      const on = s.a.clone().addScaledVector(e, -Math.sin(spin)).addScaledVector(f, Math.cos(spin));
      up.copy(a).addScaledVector(e, -Math.cos(spin) * 0.5).addScaledVector(f, -Math.sin(spin) * 0.5).normalize();
      jet.current!.quaternion.setFromRotationMatrix(s.m.lookAt(s.a, on, up));
    }
    jet.current!.position.copy(s.a);

    // The way there, drawn while a place is pointed at.
    const planned = ride ? ride.to : aim ?? -1;
    if (planned !== s.planned) {
      s.planned = planned;
      const many = planned < 0 || planned === sh.here ? 0 : Math.min(90, Math.ceil(a.angleTo(b) * 30));
      for (let i = 0; i < many; i++) { s.o.position.copy(between(a, b, (i + 1) / (many + 1), new THREE.Vector3())).multiplyScalar(lift((i + 1) / (many + 1), a, b)); s.o.scale.setScalar(1.25); s.o.updateMatrix(); plan.current!.setMatrixAt(i, s.o.matrix); }
      plan.current!.count = many;
      plan.current!.instanceMatrix.needsUpdate = true;
    }

    const eye = camera.position, v = new THREE.Vector3();
    places.forEach((_, i) => {
      const on = i === (ride ? ride.to : aim), r = rings.current[i]!;
      kit.beams[i].uniforms.uOn.value = damp(kit.beams[i].uniforms.uOn.value, on ? 1 : 0, 8, dt);
      r.scale.setScalar(1 + kit.beams[i].uniforms.uOn.value * 0.9 + (i === sh.here ? Math.sin(s.t * 3) * 0.12 : 0));
      const el = sh.labels[i];
      if (!el) return;
      v.copy(spots[i]).multiplyScalar(1.15).applyMatrix4(globe.current!.matrixWorld);
      // In front of the edge of the ball, as seen from here.
      const near = v.clone().normalize().dot(eye.clone().sub(v).normalize()), show = ride ? 0 : smoothstep(near, 0.2, 0.42);
      v.project(camera);
      el.style.transform = `translate(-50%, -100%) translate(${((v.x * 0.5 + 0.5) * size.width).toFixed(1)}px, ${((0.5 - v.y * 0.5) * size.height).toFixed(1)}px)`;
      el.style.opacity = show.toFixed(2);
      el.style.visibility = show < 0.05 ? "hidden" : "visible";
      el.toggleAttribute("data-on", on);
    });
    if (++s.frames === 2) onReady();
  });

  return (
    <>
      <points geometry={kit.stars} material={kit.night} />
      <mesh geometry={kit.round} material={kit.air} scale={1.17} />
      <group ref={globe}>
        <mesh geometry={kit.round} material={kit.ground} />
        {spots.map((p, i) => (
          <group key={i} ref={(r) => void (rings.current[i] = r)} position={p} quaternion={new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0, 1, 0), p)}>
            <mesh geometry={kit.pole} material={kit.beams[i]} scale={[1, 0.14, 1]} />
            <mesh geometry={kit.tip} material={kit.tips[i]} />
          </group>
        ))}
        <instancedMesh ref={trail} args={[kit.dot, kit.trail, 900]} frustumCulled={false} />
        <instancedMesh ref={plan} args={[kit.dot, kit.plan, 90]} frustumCulled={false} />
        <group ref={jet} scale={0.021}>
          <mesh geometry={kit.jet} material={kit.paint} />
        </group>
      </group>
    </>
  );
}

/**
 * The whole site as a small planet. Every page is a light on it; pointing at one
 * plots the way, and choosing one flies there. The labels are real links, so it
 * works as a plain set of links wherever the globe cannot be drawn. `still` is the
 * menu, whose own list already has every link.
 */
export default function Globe({ ref, onPoint, onLand, still = false }: { ref?: Ref<GlobeHandle>; onPoint?: (href: string | null) => void; onLand?: () => void; still?: boolean }) {
  const path = usePathname(), router = useRouter(), seen = useSeen();
  const host = useRef<HTMLDivElement>(null), play = usePlay(host);
  const here = Math.max(0, places.findIndex((p) => p.href === placeOf(path)?.href));
  const shared = useRef<Shared>({ want: null, ride: null, here, labels: [], zoom: 0 });
  const [warm, setWarm] = useState(false), [away, setAway] = useState(false);
  const onWarm = useCallback(() => setWarm(true), []);
  useEffect(() => {
    shared.current.here = here;
    setAway(false);
  }, [here]);

  const point = (href: string | null) => {
    const i = places.findIndex((p) => p.href === href);
    shared.current.want = i < 0 ? null : i;
  };
  const go = (href: string) => {
    const to = places.findIndex((p) => p.href === href);
    if (!play.ready || to < 0 || shared.current.ride) return false;
    if (to === shared.current.here) {
      onLand?.();
      return true;
    }
    router.prefetch(href);
    shared.current.want = null;
    shared.current.ride = { from: shared.current.here, to, t: 0 };
    setAway(true);
    return true;
  };
  useImperativeHandle(ref, () => ({ point, go }));

  return (
    <div ref={host} className={styles.globe} data-live={play.ready || undefined} data-away={away || undefined}>
      {play.mount ? (
        <Canvas
          flat
          camera={{ fov: 40, near: 0.1, far: 60, position: [0, 0, 3.9] }}
          dpr={decidePerfLevel() === "high" ? [1, 1.75] : [1, 1.25]}
          frameloop={warm && (play.near || still) ? "always" : "never"}
          onCreated={(s) => {
            quietGL(s);
            s.gl.domElement.addEventListener("webglcontextlost", play.onLost);
          }}
          style={{ position: "absolute", inset: 0, touchAction: "pan-y", cursor: "grab" }}
        >
          <World
            shared={shared}
            seen={seen}
            onReady={play.onReady}
            onLand={(to) => {
              router.push(places[to].href);
              onLand?.();
            }}
          />
          <Pace />
          <Warm onWarm={onWarm} />
        </Canvas>
      ) : null}
      <ul aria-label="Places" aria-hidden={still || undefined} className={styles.labels}>
        {places.map((p, i) => (
          <li key={p.href} ref={(el) => void (shared.current.labels[i] = el)} data-seen={seen.includes(p.href) || undefined} data-here={i === here || undefined}>
            <a
              href={p.href}
              tabIndex={still ? -1 : undefined}
              aria-current={i === here ? "page" : undefined}
              onPointerEnter={(e) => e.pointerType === "mouse" && (point(p.href), onPoint?.(p.href))}
              onPointerLeave={() => (point(null), onPoint?.(null))}
              onFocus={(e) => e.currentTarget.matches(":focus-visible") && point(p.href)}
              onClick={(e) => {
                if (e.metaKey || e.ctrlKey || e.shiftKey || e.button) return;
                e.preventDefault();
                if (!go(p.href)) router.push(p.href);
              }}
            >
              {p.label}
            </a>
          </li>
        ))}
      </ul>
    </div>
  );
}
