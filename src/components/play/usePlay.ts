"use client";

import { useEffect, useState, type RefObject } from "react";
import { decidePerfLevel, perf } from "@/lib/perf";

/**
 * When a 3D scene may exist and when it should draw. It mounts once the page
 * is idle and its place is near the screen, and never with reduced motion or
 * without a real graphics chip: the still picture in its place stays.
 */
export function usePlay(host: RefObject<HTMLElement | null>, margin = "400px") {
  const [mount, setMount] = useState(false);
  const [near, setNear] = useState(false);
  const [ready, setReady] = useState(false);
  useEffect(() => {
    if (matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    decidePerfLevel();
    if (perf.noGL || perf.software || perf.saver) return;
    const idle = window.requestIdleCallback ?? ((f: () => void) => window.setTimeout(f, 200));
    const soon = new IntersectionObserver(([e]) => e.isIntersecting && idle(() => setMount(true)), { rootMargin: margin });
    const now = new IntersectionObserver(([e]) => setNear(e.isIntersecting), { rootMargin: "-12% 0px" });
    soon.observe(host.current!);
    now.observe(host.current!);
    return () => {
      soon.disconnect();
      now.disconnect();
    };
  }, [host, margin]);
  return {
    mount,
    // It draws until its first picture is ready, even before it is on screen.
    near: near || !ready,
    ready,
    onReady: () => setReady(true),
    onLost: () => {
      setReady(false);
      setMount(false);
    },
  };
}
