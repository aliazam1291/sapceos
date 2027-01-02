"use client";

import { useEffect, useState, type RefObject } from "react";
import { decidePerfLevel, perf } from "@/lib/perf";

/**
 * When a 3D scene may exist and when it should draw. It mounts once the page
 * is idle and its place is near the screen, and never with reduced motion or
 * without a real graphics chip: the still picture in its place stays. `atOnce`
 * is for a scene that is itself near the top of its page.
 */
export function usePlay(host: RefObject<HTMLElement | null>, margin = "400px", atOnce = false) {
  const [mount, setMount] = useState(false);
  const [near, setNear] = useState(false);
  const [ready, setReady] = useState(false);
  useEffect(() => {
    if (matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    decidePerfLevel();
    if (perf.noGL || perf.software || perf.saver) return;
    const idle = window.requestIdleCallback ?? ((f: () => void) => window.setTimeout(f, 200));
    // The first screen grows when its scene is ready and pushes the rest down,
    // so a lower scene waits to see that it is still near.
    let timer = 0;
    const soon = new IntersectionObserver(
      ([e]) => {
        clearTimeout(timer);
        if (e.isIntersecting) timer = window.setTimeout(() => idle(() => setMount(true)), !atOnce && scrollY < 50 && host.current!.getBoundingClientRect().top > 100 ? 6000 : 0);
      },
      { rootMargin: margin },
    );
    const now = new IntersectionObserver(([e]) => setNear(e.isIntersecting), { rootMargin: "-12% 0px" });
    soon.observe(host.current!);
    now.observe(host.current!);
    return () => {
      clearTimeout(timer);
      soon.disconnect();
      now.disconnect();
    };
  }, [host, margin, atOnce]);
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
