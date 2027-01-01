"use client";

import Link from "next/link";
import { useEffect, useRef } from "react";
import type { Panel } from "@/content/rings";
import styles from "./HeaderRing.module.scss";

const TURN = 110_000;

/**
 * One of the home page's rings, seen from inside, at the top of a page. It
 * turns slowly and can be dragged. Everything in it is linked elsewhere on the
 * page, so it is kept out of the reading order.
 */
export default function HeaderRing({ panels }: { panels: Panel[] }) {
  const stage = useRef<HTMLDivElement>(null);
  const drum = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const el = stage.current!;
    const still = matchMedia("(prefers-reduced-motion: reduce)").matches;
    const spin = drum.current!.animate([{ transform: "translateZ(var(--z)) rotateY(0deg)" }, { transform: "translateZ(var(--z)) rotateY(360deg)" }], { duration: TURN, iterations: Infinity });
    spin.currentTime = TURN * 20;
    if (still) spin.pause();
    let held = false, moved = 0, lx = 0, v = 0, raf = 0;
    const shift = (px: number) => void (spin.currentTime = Number(spin.currentTime) - px * 34);
    const coast = () => {
      v *= 0.94;
      shift(v);
      raf = Math.abs(v) > 0.2 ? requestAnimationFrame(coast) : 0;
    };
    const down = (e: PointerEvent) => {
      held = true;
      moved = 0;
      lx = e.clientX;
      cancelAnimationFrame(raf);
    };
    const move = (e: PointerEvent) => {
      if (!held) return;
      v = e.clientX - lx;
      lx = e.clientX;
      moved += Math.abs(v);
      shift(v);
    };
    const up = () => {
      if (held && !still) raf = requestAnimationFrame(coast);
      held = false;
    };
    // A drag that ends on a panel is not a click on it.
    const click = (e: MouseEvent) => moved > 6 && e.preventDefault();
    const seen = new IntersectionObserver(([e]) => (still ? null : e.isIntersecting ? spin.play() : spin.pause()));
    seen.observe(el);
    el.addEventListener("pointerdown", down);
    el.addEventListener("click", click, true);
    addEventListener("pointermove", move);
    addEventListener("pointerup", up);
    addEventListener("pointercancel", up);
    return () => {
      cancelAnimationFrame(raf);
      spin.cancel();
      seen.disconnect();
      el.removeEventListener("pointerdown", down);
      el.removeEventListener("click", click, true);
      removeEventListener("pointermove", move);
      removeEventListener("pointerup", up);
      removeEventListener("pointercancel", up);
    };
  }, []);

  return (
    <div ref={stage} className={styles.stage} aria-hidden="true">
      <div ref={drum} className={styles.drum}>
        {panels.map((p, i) => {
          const face = p.img ? <img src={p.img} alt="" width={640} height={424} draggable={false} fetchPriority="low" /> : (
            <span data-tone={i % 3}>
              {p.big === p.title ? null : <small>{p.title}</small>}
              {p.big}
            </span>
          );
          const on = { className: styles.panel, style: { "--i": i, "--n": panels.length } as React.CSSProperties, tabIndex: -1, draggable: false, "aria-label": p.title };
          return p.href.startsWith("http") ? (
            <a key={p.id} href={p.href} target="_blank" rel="noreferrer" {...on}>
              {face}
            </a>
          ) : (
            <Link key={p.id} href={p.href} prefetch={false} {...on}>
              {face}
            </Link>
          );
        })}
      </div>
    </div>
  );
}
