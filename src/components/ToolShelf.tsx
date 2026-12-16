"use client";

import dynamic from "next/dynamic";
import { useEffect, useRef, useState } from "react";
import type { Tool } from "@/content/toolkit";
import { decidePerfLevel, perf } from "@/lib/perf";
import styles from "./Toolkit.module.scss";

const ToolLogosScene = dynamic(() => import("./space/ToolLogosScene"), { ssr: false, loading: () => null });

/**
 * The shelf: one canvas of five 3D logos over five labelled columns. The
 * labels are the content (server-rendered, what a crawler and a screen
 * reader get); the logos arrive over them once the reader is here, and
 * pointing at either a logo's column or its label lifts that logo.
 * Under reduced motion or a software rasteriser the logos are drawn once and
 * held still; only a browser with no WebGL at all gets the flat mark.
 */
export default function ToolShelf({ tools }: { tools: Tool[] }) {
  const host = useRef<HTMLDivElement>(null);
  const hover = useRef(-1);
  const [mounted, setMounted] = useState(false);
  const [go, setGo] = useState(false);
  const [lit, setLit] = useState(-1);
  const [still, setStill] = useState(false);

  useEffect(() => {
    const el = host.current;
    if (!el) return;
    // 2026-12-16 (Ali: "idk why 3d icons are 2d"). The logos used to be
    // dropped for a flat mark whenever motion was reduced (Windows' "animation
    // effects" off sets that) or WebGL ran on the CPU (hardware acceleration
    // off) — so on those machines the "3D icons" were five flat shapes. Now
    // the 3D logos render in both cases, held still and drawn once, which
    // costs one frame. Only a browser with no WebGL at all gets the flat mark.
    decidePerfLevel();
    if (perf.noGL) return;
    const hold = window.matchMedia("(prefers-reduced-motion: reduce)").matches || perf.software;
    setStill(hold);
    const near = new IntersectionObserver(
      ([e]) => {
        if (!e.isIntersecting) return;
        near.disconnect();
        if (typeof window.requestIdleCallback === "function") window.requestIdleCallback(() => setMounted(true), { timeout: 1500 });
        else window.setTimeout(() => setMounted(true), 400);
      },
      { rootMargin: "400px" },
    );
    near.observe(el);
    // Arrival: most of the shelf on screen, confirmed a beat later. If the
    // launch screen was still up when the shelf came into view, the observer
    // never fired again and the logos stayed at scale zero (an empty shelf):
    // re-check when the launch screen clears.
    let timer = 0;
    let inView = false;
    const html = document.documentElement;
    const arrive = () => {
      window.clearTimeout(timer);
      if (inView && !html.hasAttribute("data-booting")) timer = window.setTimeout(() => setGo(true), hold ? 0 : 350);
    };
    const here = new IntersectionObserver(
      ([e]) => {
        inView = e.isIntersecting;
        arrive();
      },
      { threshold: 0.6 },
    );
    here.observe(el);
    const boot = new MutationObserver(arrive);
    boot.observe(html, { attributes: true, attributeFilter: ["data-booting"] });
    return () => {
      near.disconnect();
      here.disconnect();
      boot.disconnect();
      window.clearTimeout(timer);
    };
  }, []);

  const point = (i: number) => {
    hover.current = i;
    setLit(i);
  };

  const onMove = (e: React.PointerEvent<HTMLDivElement>) => {
    const r = e.currentTarget.getBoundingClientRect();
    const i = Math.floor(((e.clientX - r.left) / r.width) * tools.length);
    if (i !== hover.current) point(Math.max(0, Math.min(tools.length - 1, i)));
  };

  return (
    <div ref={host} className={styles.shelf} data-live={mounted || undefined}>
      <div className={styles.stage} onPointerMove={onMove} onPointerLeave={() => point(-1)} aria-hidden="true">
        {mounted ? <ToolLogosScene logos={tools.map((t) => t.logo)} hover={hover} go={go || still} still={still} /> : null}
      </div>
      <ul className={styles.tools}>
        {tools.map((t, i) => (
          <li key={t.name} data-on={lit === i || undefined} onPointerEnter={() => point(i)} onPointerLeave={() => point(-1)}>
            <span className={styles.mark} aria-hidden="true" data-logo={t.logo} />
            <span className={styles.name}>{t.name}</span>
            <span className={styles.use}>{t.use}</span>
          </li>
        ))}
      </ul>
    </div>
  );
}
