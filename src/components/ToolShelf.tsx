"use client";

import dynamic from "next/dynamic";
import { Component, useCallback, useEffect, useRef, useState, type ReactNode } from "react";
import type { Tool } from "@/content/toolkit";
import { decidePerfLevel, perf } from "@/lib/perf";
import styles from "./Toolkit.module.scss";

const ToolLogosScene = dynamic(() => import("./space/ToolLogosScene"), { ssr: false, loading: () => null });

/** A canvas that cannot start or throws leaves the stills where they are. */
class KeepStills extends Component<{ children: ReactNode }, { failed: boolean }> {
  state = { failed: false };
  static getDerivedStateFromError() {
    return { failed: true };
  }
  render() {
    return this.state.failed ? null : this.props.children;
  }
}

/**
 * The shelf: one canvas of five 3D logos over five labelled columns. The
 * labels are the content (server-rendered, what a crawler and a screen
 * reader get); pointing at either a logo's column or its label lifts that
 * logo.
 *
 * The logos are 3D from the first paint (2026-12-16). Ali: "the icons are
 * still 2D", after the fix that gave every machine the canvas. The canvas was
 * never the problem: until it mounted, the shelf showed a flat CSS mark per
 * tool, then nothing while the shaders compiled. Measured on this site in the
 * reader's own Chrome, that was 4.5 s of flat shapes and a further second of
 * empty shelf. Now public/toolkit/*.webp, the same logos rendered by the same
 * scene in its opening pose, hold the shelf until the canvas has drawn a
 * frame, and for good where it never does (no WebGL, a lost context, no
 * script). There is no flat version any more: do not add one as a
 * loading state.
 */
export default function ToolShelf({ tools }: { tools: Tool[] }) {
  const host = useRef<HTMLDivElement>(null);
  const hover = useRef(-1);
  const [mounted, setMounted] = useState(false);
  const [live, setLive] = useState(false);
  const [lit, setLit] = useState(-1);
  const [still, setStill] = useState(false);

  useEffect(() => {
    const el = host.current;
    if (!el) return;
    decidePerfLevel();
    if (perf.noGL) return;
    // Reduced motion or WebGL on the CPU: drawn once and held.
    setStill(window.matchMedia("(prefers-reduced-motion: reduce)").matches || perf.software);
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
    return () => near.disconnect();
  }, []);

  const onDrawn = useCallback(() => setLive(true), []);
  const onLost = useCallback(() => setLive(false), []);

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
    <div ref={host} className={styles.shelf} data-live={live || undefined}>
      <div className={styles.stage} onPointerMove={onMove} onPointerLeave={() => point(-1)} aria-hidden="true">
        <div className={styles.stills}>
          {tools.map((t) => (
            // Already small (10 to 25 KB) and transparent: nothing for the optimiser to do.
            // eslint-disable-next-line @next/next/no-img-element
            <img key={t.logo} src={`/toolkit/${t.logo}.webp`} alt="" width={360} height={360} loading="lazy" decoding="async" />
          ))}
        </div>
        {mounted ? (
          <KeepStills>
            <ToolLogosScene logos={tools.map((t) => t.logo)} hover={hover} still={still} onDrawn={onDrawn} onLost={onLost} />
          </KeepStills>
        ) : null}
      </div>
      <ul className={styles.tools}>
        {tools.map((t, i) => (
          <li key={t.name} data-on={lit === i || undefined} onPointerEnter={() => point(i)} onPointerLeave={() => point(-1)}>
            <span className={styles.name}>{t.name}</span>
            <span className={styles.use}>{t.use}</span>
          </li>
        ))}
      </ul>
    </div>
  );
}
