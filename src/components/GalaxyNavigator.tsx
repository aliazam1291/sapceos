"use client";

import dynamic from "next/dynamic";
import { useEffect, useRef, useState } from "react";
import SceneStill from "./space/SceneStill";
import styles from "./GalaxyNavigator.module.scss";

const DynamicInteractiveGalaxy = dynamic(() => import("@/components/space/InteractiveGalaxy"), {
  ssr: false,
  loading: () => null,
});

/**
 * The hero's galaxy stage, gated so it never competes with the headline.
 *
 * `next/dynamic` keeps three.js out of the first-paint bundle, but it starts
 * fetching the chunk the moment this component renders — which is hydration,
 * which is exactly when the text is trying to paint. Measured on the production
 * build: the 231kb 3D chunk was requested at 872ms and LCP landed at 1084ms, so
 * a quarter of a megabyte was in flight against the one element that has to be
 * fast. DESIGN_DIRECTION.md asks for the scenes to be "gated behind idle and/or
 * intersection"; the dynamic import alone is not that gate.
 *
 * Waiting for an idle callback moves the request after first paint. The timeout
 * is the floor: on a busy main thread idle may never come, and the stage should
 * still arrive rather than never loading at all.
 *
 * And on intersection (2026-12-22): the flight moved below the case studies,
 * so on a phone the whole galaxy was loading and compiling four screens away
 * from a reader still on the first one. It starts a screen and a half out,
 * which on a desktop is still "straight away".
 */
export default function GalaxyNavigator({
  flightTo = null,
  flightControlled = false,
  flightLeaving = false,
}: {
  flightTo?: string | null;
  flightControlled?: boolean;
  /** The flight is ending: the ship climbs out and hands off to the companion. */
  flightLeaving?: boolean;
}) {
  const [ready, setReady] = useState(false);
  const [near, setNear] = useState(false);
  /** The galaxy has compiled and drawn; its picture can step aside. */
  const [drawn, setDrawn] = useState(false);
  const shell = useRef<HTMLDivElement>(null);

  useEffect(() => {
    let timer = 0;
    // `space:ready` is the moment the shaders are warm; the first frames follow.
    const onReady = () => {
      timer = window.setTimeout(() => setDrawn(true), 250);
    };
    window.addEventListener("space:ready", onReady, { once: true });
    return () => {
      window.clearTimeout(timer);
      window.removeEventListener("space:ready", onReady);
    };
  }, []);

  useEffect(() => {
    const el = shell.current;
    if (!el) return;
    const io = new IntersectionObserver(
      ([entry]) => {
        if (!entry.isIntersecting) return;
        io.disconnect();
        setNear(true);
      },
      { rootMargin: "150% 0px" },
    );
    io.observe(el);
    return () => io.disconnect();
  }, []);

  useEffect(() => {
    if (!near) return;
    const idle = typeof window.requestIdleCallback === "function";
    const id = idle
      ? window.requestIdleCallback(() => setReady(true), { timeout: 2000 })
      : window.setTimeout(() => setReady(true), 700);

    return () => {
      if (idle) window.cancelIdleCallback(id as number);
      else window.clearTimeout(id as number);
    };
  }, [near]);

  // No fullscreen toggle here: this is the hero preview, and the nav already
  // carries a dedicated "Galaxy 3D" route for the full-page experience.
  return (
    <>
      {ready ? (
        <DynamicInteractiveGalaxy
          embedded
          allowFullscreen={false}
          flightTo={flightTo}
          flightControlled={flightControlled}
          flightLeaving={flightLeaving}
        />
      ) : (
        <div ref={shell} className={styles.shell} aria-hidden="true" />
      )}
      <SceneStill name="galaxy" gone={drawn} />
    </>
  );
}
