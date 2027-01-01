"use client";

import { useEffect, useRef, useState, type ReactNode } from "react";

type Road = { d: string; w: number; h: number; r: number; start: number; names: { d: string; name: string }[] };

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
  const glow = useRef<HTMLDivElement>(null);
  const [road, setRoad] = useState<Road | null>(null);
  const [lamps, setLamps] = useState<{ x: number; y: number; a: number }[]>([]);

  useEffect(() => {
    const el = host.current!;
    const plot = () => {
      const w = el.clientWidth, h = el.scrollHeight;
      const margin = Math.max(0, (w - 1280) / 2) + 40;
      const wide = margin >= 104;
      const r = w < 768 ? 38 : wide ? Math.min(66, margin * 0.52) : 52;
      const side = [wide ? margin / 2 - 6 : -r * 1.6, wide ? w - margin / 2 + 6 : w + r * 1.6];
      const top = el.getBoundingClientRect().top;
      const stops = [...el.children].filter((c) => c.tagName === "SECTION").map((c) => c.querySelector("[data-stop]") ?? c);
      let x = w < 768 ? w * 0.72 : w * 0.6, at = 1;
      // It comes out from under the scene, where the 3D road fades.
      const start = stops[0].getBoundingClientRect().top - top;
      let d = `M${x} ${start - 20}`;
      const names: Road["names"] = [];
      stops.forEach((s, i) => {
        const y = s.getBoundingClientRect().top - top, gap = parseFloat(getComputedStyle(s).paddingTop);
        const last = i === stops.length - 1;
        const to = last ? w / 2 : side[at];
        // Down, round a bend that fits in the margin, across the gap, and down again.
        const bend = Math.max(r * 1.15, Math.min(margin - margin / 2 + 6, r * 1.6)), way = Math.sign(to - x), k = bend * 0.45;
        const a = y + gap * 0.45 - 5, b = a + 10;
        d += ` L${x} ${a - bend} C${x} ${a - k} ${x + way * k} ${a} ${x + way * bend} ${a} L${to - way * bend} ${b} C${to - way * k} ${b} ${to} ${b + k} ${to} ${b + bend}`;
        if (last) d += ` L${to} ${Math.max(b + bend, y + gap - r * 0.7)}`;
        // The name of the place, painted across the road, always left to right.
        const ends = [`${x + way * bend} ${a}`, `${to - way * bend} ${b}`];
        if (way < 0) ends.reverse();
        const name = (s as HTMLElement).dataset.stop || (s as HTMLElement).dataset.section;
        if (name && !last) names.push({ d: `M${ends[0]} L${ends[1]}`, name });
        x = to;
        at = 1 - at;
      });
      setRoad((old) => (old && old.d === d && old.h === h ? old : { d, w, h, r, start, names }));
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
    // Lamps stand where the road runs straight, on the side facing the words.
    const posts: typeof lamps = [];
    for (let l = 260; l < long - 300; l += 330) {
      const a = path.getPointAtLength(l), b = path.getPointAtLength(l + 8);
      if (Math.abs(b.y - a.y) > 7.6) posts.push({ x: a.x, y: a.y, a: a.x < road.w / 2 ? 1 : -1 });
    }
    setLamps(posts);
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
    // Lamps come on ahead of the car, and signs catch its headlights.
    const signs = [...el.querySelectorAll<HTMLElement>("[data-sign]")];
    let tops: number[] = [], tall = 0;
    const light = (y: number) => {
      if (tall !== el.scrollHeight) {
        tall = el.scrollHeight;
        const top = el.getBoundingClientRect().top;
        tops = signs.map((n) => n.getBoundingClientRect().top - top);
      }
      signs.forEach((n, i) => void (tops[i] < y + 130 && !n.dataset.lit && (n.dataset.lit = "1")));
      for (const n of glow.current!.children) (n as HTMLElement).style.opacity = Number((n as HTMLElement).dataset.y) < y + 420 ? "1" : "0";
    };
    let back = false, seen = -999;
    const step = (now: number) => {
      const dt = Math.min(0.05, (now - then) / 1000 || 0.016);
      then = now;
      const to = want(), gap = to - at;
      if (Math.abs(gap) > 60) back = gap < 0;
      at = still ? to : at + gap * (1 - Math.exp(-dt * 4.5));
      const settled = put(back);
      const y = spot(at)[1];
      if (Math.abs(y - seen) > 40) light((seen = y));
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
    light(spot(at)[1]);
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
            <path d={road.d} stroke="#04060f" strokeWidth={r + 16} />
            <path d={road.d} stroke="#5d7bff" strokeWidth={r + 5} />
            {/* Cat's eyes: bright studs down each kerb, under the tarmac. */}
            <path d={road.d} stroke="#eef1ff" strokeWidth={r + 11} strokeDasharray="5 41" />
            <path ref={line} d={road.d} stroke="#0a0f24" strokeWidth={r + 1} />
            {/* Edge lines, then the two wet tracks that wheels leave. */}
            <path d={road.d} stroke="#c9d3ff" strokeWidth={r * 0.87} />
            <path d={road.d} stroke="#0c1129" strokeWidth={r * 0.87 - 3} />
            <path d={road.d} stroke="#1b2450" strokeWidth={r * 0.62} />
            <path d={road.d} stroke="#0e1430" strokeWidth={r * 0.28} />
            <path d={road.d} stroke="#eef1ff" strokeWidth={r < 40 ? 2 : 3} strokeDasharray={r < 40 ? "11 15" : "20 26"} />
            {road.names.map((n, i) => (
              <g key={i}>
                <path id={`road-name-${i}`} d={n.d} />
                {/* Once to clear the markings, once for the letters. */}
                {[r * 0.26, 0].map((gap) => (
                  <text key={gap} fontSize={r * 0.5} fontWeight="700" letterSpacing={r * 0.1} dominantBaseline="central" textAnchor="middle" fill="#eef1ff" stroke="#0e1430" strokeWidth={gap} strokeLinejoin="round">
                    <textPath href={`#road-name-${i}`} startOffset="50%">{n.name}</textPath>
                  </text>
                ))}
              </g>
            ))}
          </svg>
          <div ref={glow}>
            {lamps.map((p) => (
              <div key={p.y} data-y={p.y} style={{ transform: `translate(${p.x}px, ${p.y}px)` }} className="absolute top-0 left-0 opacity-0 transition-opacity duration-700">
                <div style={{ width: r * 3.2, height: r * 4.4, left: -r * 1.6, top: -r * 2.2 }} className="absolute bg-[radial-gradient(closest-side,rgb(255_226_184/0.34),rgb(255_190_120/0.1)_55%,transparent)]" />
                <div style={{ width: r * 0.62, left: p.a > 0 ? r * 0.18 : -r * 0.8 }} className="absolute -top-0.5 h-1 rounded-full bg-[#4a5688]" />
                <div style={{ left: p.a > 0 ? r * 0.06 : -r * 0.06 - 20 }} className="absolute -top-1.5 h-3 w-5 rounded-full bg-[#fff1d8] shadow-[0_0_18px_5px_rgb(255_214_160/0.7)]" />
              </div>
            ))}
          </div>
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
