"use client";

import dynamic from "next/dynamic";
import { useEffect, useRef, useState } from "react";
import type { FormName } from "./forms";
import styles from "./PageForm.module.scss";

const FormScene = dynamic(() => import("./FormScene"), { ssr: false, loading: () => null });

/**
 * Forms with a picture for phones (tools/scene-stills.mjs, 2026-12-22). There
 * the figure is 96px beside the lede, and the live one brought the whole 3D
 * library, 235 KB, to pages that have no other use for it.
 */
const STILLS = new Set<FormName>(["probe", "station", "crystal", "satellite", "truss"]);

/**
 * A page's signature object.
 *
 * Mounts only when it is near the viewport AND the browser has gone idle, and
 * never at all under reduced motion — the page must be complete without it.
 * The label is the text alternative, since WebGL is invisible to crawlers and
 * assistive tech alike.
 */
export default function PageForm({
  form,
  label,
  seed,
  size = 320,
  className,
}: {
  form: FormName;
  label: string;
  seed?: string;
  /** Rendered width in px; the stage is square. */
  size?: number;
  className?: string;
}) {
  const host = useRef<HTMLDivElement>(null);
  const [mounted, setMounted] = useState(false);
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    if (STILLS.has(form) && window.matchMedia("(max-width: 767px)").matches) return;
    const el = host.current;
    if (!el) return;

    const io = new IntersectionObserver(
      ([entry]) => {
        setVisible(entry.isIntersecting);
        if (!entry.isIntersecting) return;

        // Near the viewport is necessary but not sufficient — wait for idle so
        // the object never competes with the page's own first paint.
        const supportsIdle = typeof window.requestIdleCallback === "function";
        if (supportsIdle) window.requestIdleCallback(() => setMounted(true), { timeout: 1500 });
        else window.setTimeout(() => setMounted(true), 500);
      },
      { rootMargin: "300px" },
    );

    io.observe(el);
    return () => io.disconnect();
  }, [form]);

  return (
    <div
      ref={host}
      className={`${styles.stage} ${className ?? ""}`}
      style={{ maxWidth: `${size}px` }}
      role="img"
      aria-label={label}
      // The page header lays a wireframe figure beside the lede on a phone
      // (ui.module.scss `.pageAside`); this is how it knows one from a
      // hologram or a drone.
      data-pageform=""
    >
      {STILLS.has(form) ? (
        // eslint-disable-next-line @next/next/no-img-element
        <img className={styles.phoneStill} src={`/stills/form-${form}.webp`} alt="" loading="lazy" decoding="async" />
      ) : null}
      {mounted ? <FormScene form={form} seed={seed} paused={!visible} /> : null}
    </div>
  );
}
