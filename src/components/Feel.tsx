"use client";

import { useEffect } from "react";

/**
 * Pictures lean towards the pointer and catch the light; main buttons are
 * pulled a little before they are pressed. One listener for the whole site:
 * mark a picture with `data-tilt`, or a row of buttons with `data-pull`. A
 * mouse only, and nothing at all for people who asked for less motion.
 */
export default function Feel() {
  useEffect(() => {
    if (!matchMedia("(hover: hover) and (pointer: fine) and (prefers-reduced-motion: no-preference)").matches) return;
    let on: HTMLElement | null = null, box: DOMRect, x = 0, y = 0, due = 0;
    const draw = () => {
      due = 0;
      if (!on) return;
      const px = (x - box.left) / box.width - 0.5, py = (y - box.top) / box.height - 0.5, s = on.style;
      if (on.hasAttribute("data-tilt")) {
        s.setProperty("--ry", `${px * 7}deg`);
        s.setProperty("--rx", `${py * -7}deg`);
        s.setProperty("--mx", `${(px + 0.5) * 100}%`);
        s.setProperty("--my", `${(py + 0.5) * 100}%`);
      } else s.setProperty("translate", `${px * 9}px ${py * 9}px`);
    };
    const leave = () => {
      if (!on) return;
      for (const v of ["--rx", "--ry", "translate"]) on.style.removeProperty(v);
      on.removeAttribute("data-lit");
      on = null;
    };
    const move = (e: PointerEvent) => {
      const el = (e.target as Element).closest?.<HTMLElement>("[data-tilt], [data-pull] > a, [data-pull] > button") ?? null;
      if (el !== on) {
        leave();
        if (!el) return;
        on = el;
        // Read once on the way in, while it is still flat.
        box = el.getBoundingClientRect();
        el.setAttribute("data-lit", "");
      }
      [x, y] = [e.clientX, e.clientY];
      due ||= requestAnimationFrame(draw);
    };
    addEventListener("pointermove", move, { passive: true });
    // Scrolling moves the picture from under the pointer.
    addEventListener("scroll", leave, { passive: true });
    document.addEventListener("pointerleave", leave);
    return () => {
      leave();
      cancelAnimationFrame(due);
      removeEventListener("pointermove", move);
      removeEventListener("scroll", leave);
      document.removeEventListener("pointerleave", leave);
    };
  }, []);
  return null;
}
