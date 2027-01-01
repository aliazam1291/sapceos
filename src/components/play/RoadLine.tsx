"use client";

import { useEffect, useRef, useState, type ReactNode } from "react";

/**
 * The road from the 3D scene, seen from above, running on down the page. It
 * keeps to the margin beside each section and crosses over in the gap before
 * the next, and the car drives it as the reader scrolls. Where there is no
 * margin to spare the road leaves the screen between crossings.
 */
export default function RoadLine({ children }: { children: ReactNode }) {
  const host = useRef<HTMLDivElement>(null);
  const line = useRef<SVGPathElement>(null);
  const car = useRef<HTMLDivElement>(null);
  const [road, setRoad] = useState<{ d: string; w: number; h: number; r: number; start: number } | null>(null);

  useEffect(() => {
    const el = host.current!;
    const plot = () => {
      const w = el.clientWidth, h = el.scrollHeight;
      const margin = Math.max(0, (w - 1280) / 2) + 40;
      const wide = margin >= 104;
      const r = w < 768 ? 30 : 52;
      const side = [wide ? margin / 2 - 6 : -r * 1.6, wide ? w - margin / 2 + 6 : w + r * 1.6];
      const top = el.getBoundingClientRect().top;
      const stops = [...el.children].filter((c) => c.tagName === "SECTION").map((c) => c.querySelector("[data-stop]") ?? c);
      let x = w < 768 ? w * 0.72 : w * 0.6, at = 1;
      // It comes out from under the scene, where the 3D road fades.
      const start = stops[0].getBoundingClientRect().top - top;
      let d = `M${x} ${start - 20}`;
      stops.forEach((s, i) => {
        const y = s.getBoundingClientRect().top - top, gap = parseFloat(getComputedStyle(s).paddingTop);
        const last = i === stops.length - 1;
        const to = last ? w / 2 : side[at];
        const from = y + r * 0.55, end = y + Math.max(gap - r * 0.7, r * 1.6);
        d += ` L${x} ${from} C${x} ${end - (end - from) * 0.05} ${to} ${from + (end - from) * 0.05} ${to} ${end}`;
        x = to;
        at = 1 - at;
      });
      setRoad((old) => (old && old.d === d && old.h === h ? old : { d, w, h, r, start }));
    };
    plot();
    const watch = new ResizeObserver(plot);
    watch.observe(el);
    return () => watch.disconnect();
  }, []);

  useEffect(() => {
    if (!road || !line.current) return;
    const path = line.current, el = host.current!, body = car.current!;
    const long = path.getTotalLength(), N = 700;
    const pts = Array.from({ length: N + 1 }, (_, i) => path.getPointAtLength((i / N) * long));
    const still = matchMedia("(prefers-reduced-motion: reduce)").matches;
    const spot = (l: number) => {
      const f = Math.min(N - 0.001, Math.max(0, (l / long) * N)), i = Math.floor(f), a = pts[i], b = pts[i + 1];
      return [a.x + (b.x - a.x) * (f - i), a.y + (b.y - a.y) * (f - i)];
    };
    // How far along the road it is at the reader's height on the page.
    const want = () => {
      const y = innerHeight * 0.58 - el.getBoundingClientRect().top;
      let lo = 0, hi = N;
      while (lo < hi) {
        const m = (lo + hi) >> 1;
        if (pts[m].y < y) lo = m + 1;
        else hi = m;
      }
      return Math.min(long - road.r * 1.3, (lo / N) * long);
    };
    let at = want(), frame = 0, then = 0, turn: number | null = null;
    const put = (back: boolean) => {
      const [x, y] = spot(at), [x1, y1] = spot(at + 14), [x0, y0] = spot(at - 14);
      let a = (Math.atan2(y1 - y0, x1 - x0) * 180) / Math.PI + 90 + (back ? 180 : 0);
      if (turn === null) turn = a;
      while (a - turn > 180) a -= 360;
      while (a - turn < -180) a += 360;
      turn += (a - turn) * (still ? 1 : 0.16);
      body.style.transform = `translate3d(${x}px, ${y}px, 0) rotate(${turn}deg)`;
      return Math.abs(a - turn) < 0.3;
    };
    let back = false;
    const step = (now: number) => {
      const dt = Math.min(0.05, (now - then) / 1000 || 0.016);
      then = now;
      const to = want(), gap = to - at;
      if (Math.abs(gap) > 60) back = gap < 0;
      at = still ? to : at + gap * (1 - Math.exp(-dt * 4.5));
      const settled = put(back);
      frame = Math.abs(gap) > 0.5 || !settled ? requestAnimationFrame(step) : 0;
    };
    const wake = () => {
      const b = el.getBoundingClientRect();
      if (!frame && b.top < innerHeight && b.bottom > 0) {
        then = performance.now();
        frame = requestAnimationFrame(step);
      }
    };
    put(false);
    addEventListener("scroll", wake, { passive: true });
    return () => {
      removeEventListener("scroll", wake);
      cancelAnimationFrame(frame);
    };
  }, [road]);

  const r = road?.r ?? 52;
  return (
    <div ref={host} className="relative isolate">
      {road ? (
        <div aria-hidden="true" data-roadline className="pointer-events-none absolute inset-0 -z-10 overflow-x-clip">
          <svg width={road.w} height={road.h} fill="none" className="absolute top-0 left-0 block">
            {/* Blue night air round the road, then kerb, tarmac and markings. */}
            {Array.from({ length: 16 }, (_, i) => 10 - i * 0.55).map((k) => (
              <path key={k} d={road.d} stroke="#2f4dff" strokeOpacity={0.011} strokeWidth={r * k} strokeLinecap="round" />
            ))}
            <path d={road.d} stroke="#5d7bff" strokeWidth={r + 5} />
            <path ref={line} d={road.d} stroke="#0b1026" strokeWidth={r} />
            <path d={road.d} stroke="#141c40" strokeWidth={r * 0.5} />
            <path d={road.d} stroke="#dfe6ff" strokeOpacity="0.75" strokeWidth={r < 40 ? 1.5 : 2.5} strokeDasharray={r < 40 ? "9 12" : "16 20"} />
          </svg>
          <div style={{ top: road.start - 24, height: r * 2.2 }} className="absolute inset-x-0 bg-linear-to-b from-ground from-25% to-transparent" />
          <div ref={car} className="absolute top-0 left-0 will-change-transform">
            <div style={{ width: r * 5, height: r * 4.6, left: -r * 2.5, top: -r * 5.1 }} className="absolute bg-[radial-gradient(50%_96%_at_50%_100%,rgb(190_208_255/0.5),rgb(70_100_255/0.16)_45%,transparent_72%)] [clip-path:polygon(44%_100%,56%_100%,100%_0,0_0)]" />
            <div style={{ width: r * 2, height: r * 2, left: -r, top: r * 0.1 }} className="absolute bg-[radial-gradient(closest-side,rgb(255_40_30/0.24),transparent)]" />
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src="/play/car-top.webp" alt="" width={220} height={480} style={{ width: r * 0.66, height: r * 1.44, left: -r * 0.33, top: -r * 0.72 }} className="absolute max-w-none" />
          </div>
        </div>
      ) : null}
      {children}
    </div>
  );
}
