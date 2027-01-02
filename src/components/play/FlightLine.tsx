"use client";

import { useEffect, useRef, useState, type ReactNode } from "react";

type Route = { d: string; w: number; h: number; r: number };

/** N + 1 places evenly along a path of `L` and `C` pieces. (Asking the browser for each took 0.4 s on a page this tall.) */
function walk(d: string, N: number) {
  const raw: { x: number; y: number; l: number }[] = [];
  const add = (x: number, y: number) => {
    const p = raw.at(-1);
    raw.push({ x, y, l: p ? p.l + Math.hypot(x - p.x, y - p.y) : 0 });
  };
  for (const [, kind, rest] of d.matchAll(/([MLC])([^MLC]+)/g)) {
    const n = rest.trim().split(/[\s,]+/).map(Number);
    if (kind !== "C") add(n[0], n[1]);
    else {
      const { x, y } = raw.at(-1)!;
      for (let i = 1; i <= 32; i++) {
        const t = i / 32, u = 1 - t, a = u * u * u, b = 3 * u * u * t, c = 3 * u * t * t, e = t * t * t;
        add(a * x + b * n[0] + c * n[2] + e * n[4], a * y + b * n[1] + c * n[3] + e * n[5]);
      }
    }
  }
  const long = raw.at(-1)!.l;
  let k = 1;
  const pts = Array.from({ length: N + 1 }, (_, i) => {
    const l = (i / N) * long;
    while (k < raw.length - 1 && raw[k].l < l) k++;
    const p = raw[k - 1], q = raw[k], t = q.l > p.l ? Math.min(1, (l - p.l) / (q.l - p.l)) : 0;
    return { x: p.x + (q.x - p.x) * t, y: p.y + (q.y - p.y) * t };
  });
  return { pts, long };
}

/**
 * The jet's route down the page. It keeps to the margin beside each section,
 * crosses over in the gap before the next, and flies as the reader scrolls.
 * Where there is no margin to spare it leaves the screen between crossings.
 */
export default function FlightLine({ children }: { children: ReactNode }) {
  const host = useRef<HTMLDivElement>(null);
  const jet = useRef<HTMLDivElement>(null);
  const trail = useRef<SVGGElement>(null);
  const [route, setRoute] = useState<Route | null>(null);

  useEffect(() => {
    const el = host.current!;
    const plot = () => {
      const w = el.clientWidth, h = el.scrollHeight;
      const margin = Math.max(0, (w - 1280) / 2) + 40;
      const wide = margin >= 104;
      const r = w < 768 ? 38 : wide ? Math.min(66, margin * 0.52) : 52;
      const side = [wide ? margin / 2 - 6 : -r * 1.8, wide ? w - margin / 2 + 6 : w + r * 1.8];
      const top = el.getBoundingClientRect().top;
      const stops = [...el.children].filter((c) => c.tagName === "SECTION").map((c) => c.querySelector("[data-stop]") ?? c);
      let x = w < 768 ? w * 0.72 : w * 0.6, at = 1;
      let d = `M${x} ${stops[0].getBoundingClientRect().top - top - 20}`;
      stops.forEach((s, i) => {
        const y = s.getBoundingClientRect().top - top, gap = parseFloat(getComputedStyle(s).paddingTop);
        const last = i === stops.length - 1;
        const to = last ? w / 2 : side[at];
        // Down, round a bend, across the gap, and down again.
        const bend = Math.max(r * 1.15, Math.min(margin / 2 + 6, r * 1.6)), way = Math.sign(to - x), k = bend * 0.45;
        const a = y + gap * 0.45 - 5, b = a + 10;
        d += ` L${x} ${a - bend} C${x} ${a - k} ${x + way * k} ${a} ${x + way * bend} ${a} L${to - way * bend} ${b} C${to - way * k} ${b} ${to} ${b + k} ${to} ${b + bend}`;
        if (last) d += ` L${to} ${Math.max(b + bend, y + gap - r * 1.1)}`;
        x = to;
        at = 1 - at;
      });
      setRoute((old) => (old && old.d === d && old.h === h ? old : { d, w, h, r }));
    };
    plot();
    const watch = new ResizeObserver(plot);
    watch.observe(el);
    return () => watch.disconnect();
  }, []);

  useEffect(() => {
    if (!route) return;
    const el = host.current!, body = jet.current!, puffs = [...trail.current!.children];
    const N = 700, { pts, long } = walk(route.d, N);
    const still = matchMedia("(prefers-reduced-motion: reduce)").matches;
    const spot = (l: number) => {
      const f = Math.min(N - 0.001, Math.max(0, (l / long) * N)), i = Math.floor(f), a = pts[i], b = pts[i + 1];
      return [a.x + (b.x - a.x) * (f - i), a.y + (b.y - a.y) * (f - i)];
    };
    // How far along it is at the reader's height on the page.
    const want = () => {
      const y = innerHeight * 0.58 - el.getBoundingClientRect().top;
      let lo = 0, hi = N;
      while (lo < hi) {
        const m = (lo + hi) >> 1;
        if (pts[m].y < y) lo = m + 1;
        else hi = m;
      }
      return Math.min(long, (lo / N) * long);
    };
    let at = want(), frame = 0, then = 0, turn: number | null = null, back = false;
    const put = () => {
      const [x, y] = spot(at), [x1, y1] = spot(at + 14), [x0, y0] = spot(at - 14);
      let a = (Math.atan2(y1 - y0, x1 - x0) * 180) / Math.PI + 90 + (back ? 180 : 0);
      if (turn === null) turn = a;
      while (a - turn > 180) a -= 360;
      while (a - turn < -180) a += 360;
      turn += (a - turn) * (still ? 1 : 0.16);
      body.style.transform = `translate3d(${x}px, ${y}px, 0) rotate(${turn}deg)`;
      // Its vapour, longest and faintest first, hanging where it has been.
      const from = back ? 1 : -1;
      puffs.forEach((p, i) => {
        const far = 900 - i * 125;
        let d = "";
        for (let l = 12; l <= far; l += 18) d += `${d ? "L" : "M"}${spot(at + from * l).map((v) => v.toFixed(1)).join(" ")}`;
        p.setAttribute("d", d);
      });
      return Math.abs(a - turn) < 0.3;
    };
    const step = (now: number) => {
      const dt = Math.min(0.05, (now - then) / 1000 || 0.016);
      then = now;
      const to = want(), gap = to - at;
      if (Math.abs(gap) > 60) back = gap < 0;
      at = still ? to : at + gap * (1 - Math.exp(-dt * 4.5));
      const settled = put();
      frame = Math.abs(gap) > 0.5 || !settled ? requestAnimationFrame(step) : 0;
    };
    // The journey's sky covers the whole screen while it is flown: nothing to draw behind it.
    const sky = el.querySelector("[data-sky]");
    let hidden = false;
    const wake = () => {
      const b = el.getBoundingClientRect(), over = sky?.getBoundingClientRect();
      if (over && over.top <= 0 && over.bottom >= innerHeight) {
        hidden = true;
        return;
      }
      if (hidden) at = want();
      hidden = false;
      if (!frame && b.top < innerHeight && b.bottom > 0) {
        then = performance.now();
        frame = requestAnimationFrame(step);
      }
    };
    put();
    addEventListener("scroll", wake, { passive: true });
    return () => {
      removeEventListener("scroll", wake);
      cancelAnimationFrame(frame);
    };
  }, [route]);

  const r = route?.r ?? 52;
  return (
    <div ref={host} className="relative isolate">
      {route ? (
        <div aria-hidden="true" data-flightline className="pointer-events-none absolute inset-0 -z-10 overflow-clip">
          <svg width={route.w} height={route.h} fill="none" className="absolute top-0 left-0 block">
            <path d={route.d} stroke="#5d7bff" strokeOpacity={0.5} strokeWidth={2} strokeDasharray="2 12" strokeLinecap="round" />
          </svg>
          <svg width={route.w} height={route.h} fill="none" stroke="#dfe6ff" strokeLinecap="round" strokeLinejoin="round" className="absolute top-0 left-0 block">
            <g ref={trail}>
              {[0, 1, 2, 3, 4, 5, 6].map((i) => (
                <path key={i} strokeOpacity={0.05 + i * 0.02} strokeWidth={r * (0.2 - i * 0.022)} />
              ))}
            </g>
          </svg>
          <div ref={jet} className="absolute top-0 left-0 will-change-transform">
            <div style={{ width: r * 5, height: r * 5, left: -r * 2.5, top: -r * 2.5 }} className="absolute bg-[radial-gradient(closest-side,rgb(80_110_255/0.3),transparent)]" />
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src="/play/jet-top.webp" alt="" width={400} height={640} style={{ width: r * 1.5, height: r * 2.4, left: -r * 0.75, top: -r * 1.2 }} className="absolute max-w-none" />
          </div>
        </div>
      ) : null}
      {children}
    </div>
  );
}
