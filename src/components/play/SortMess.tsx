"use client";

import { useEffect, useRef, useState, type ReactNode } from "react";
import { usePlay } from "./usePlay";

type Step = { step: string; how: string; example: string };
type Scene = Awaited<ReturnType<typeof import("@/components/covers/sort").sortScene>>;

/**
 * How I sort one out, as one real mess: scrolling turns the heap into a plan,
 * the plan into a product and the product into a result. Without 3D the four
 * steps are the list passed in as `children`.
 */
export default function SortMess({ title, steps, children }: { title: ReactNode; steps: readonly Step[]; children: ReactNode }) {
  const host = useRef<HTMLDivElement>(null), room = useRef<HTMLDivElement>(null), fill = useRef<HTMLSpanElement>(null), words = useRef<HTMLOListElement>(null), scene = useRef<Scene | null>(null);
  const free = useRef<[number, number]>([0.25, 0.85]);
  const at = useRef(0), press = useRef({ x: 0, y: 0 });
  const { mount, near, ready, onReady, onLost } = usePlay(host, "900px");
  const [now, setNow] = useState(0);
  const n = steps.length;

  useEffect(() => {
    if (!mount) return;
    let over = false, made: Scene | null = null;
    const canvas = document.createElement("canvas");
    canvas.className = "block h-full w-full";
    room.current!.append(canvas);
    import("@/components/covers/sort")
      .then(async ({ sortScene }) => {
        if (over) return;
        made = await sortScene(canvas, at, free, onLost);
        if (over) return made.end();
        scene.current = made;
        onReady();
      })
      .catch(() => !over && onLost());
    return () => {
      over = true;
      scene.current = null;
      made?.end();
      canvas.remove();
    };
    // usePlay's two callbacks only set state.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [mount]);
  useEffect(() => scene.current?.live(near), [near, ready]);

  useEffect(() => {
    if (!ready) return;
    const read = () => {
      const b = host.current!.getBoundingClientRect();
      at.current = Math.min(n - 0.001, Math.max(0, (-b.top / (b.height - innerHeight)) * n));
      setNow(Math.floor(at.current));
      fill.current!.style.transform = `scaleX(${at.current / n})`;
      scene.current?.wake();
    };
    // The picture stands between the title and the words; on a wide screen the words are beside it.
    const fit = () => {
      const b = room.current!.getBoundingClientRect(), name = host.current!.querySelector("h2")!.getBoundingClientRect(), side = b.width > b.height;
      const top = Math.min(...[...words.current!.children].map((c) => c.getBoundingClientRect().height).map((h) => words.current!.getBoundingClientRect().bottom - h));
      free.current = [(name.bottom - b.top) / b.height, side ? 0.86 : (top - b.top) / b.height];
      read();
    };
    fit();
    addEventListener("scroll", read, { passive: true });
    addEventListener("resize", fit);
    return () => {
      removeEventListener("scroll", read);
      removeEventListener("resize", fit);
    };
  }, [ready, n]);

  const go = (i: number) => {
    const el = host.current!;
    scrollTo({ top: el.getBoundingClientRect().top + scrollY + ((i + 0.64) / n) * (el.offsetHeight - innerHeight), behavior: "smooth" });
  };

  return (
    <div ref={host} data-play={ready || undefined} style={ready ? { height: `${n * 80 + 100}svh` } : undefined}>
      <div className={ready ? "sticky top-0 h-svh min-h-[34rem] overflow-hidden" : ""}>
        <div
          ref={room}
          aria-hidden="true"
          data-sortstage
          className={`touch-pan-y transition-opacity duration-700 select-none ${ready ? "absolute inset-0" : "pointer-events-none fixed top-0 left-0 h-svh w-full opacity-0"}`}
          onPointerMove={(e) => {
            if (e.pointerType === "mouse" || e.buttons) scene.current?.hand(e.clientX, e.clientY, e.pointerType === "mouse");
          }}
          onPointerDown={(e) => {
            press.current = { x: e.clientX, y: e.clientY };
          }}
          onPointerUp={(e) => {
            if (!e.button && Math.hypot(e.clientX - press.current.x, e.clientY - press.current.y) < 8) scene.current?.mess();
            if (e.pointerType !== "mouse") scene.current?.hand();
          }}
          onPointerCancel={() => scene.current?.hand()}
          onPointerLeave={() => scene.current?.hand()}
        />
        {ready ? (
          <>
            <div aria-hidden="true" className="pointer-events-none absolute inset-x-0 top-0 h-48 bg-linear-to-b from-ground to-transparent" />
            <div aria-hidden="true" className="pointer-events-none absolute inset-x-0 bottom-0 h-3/5 bg-linear-to-t from-ground to-transparent md:h-32" />
            <div aria-hidden="true" className="pointer-events-none absolute inset-y-0 left-0 hidden w-1/2 bg-linear-to-r from-ground/80 to-transparent md:block" />
          </>
        ) : null}
        <div className={ready ? "pointer-events-none absolute inset-0 mx-auto flex max-w-7xl flex-col px-5 pt-20 pb-22 md:px-10 md:pt-28 md:pb-10 [&_button]:pointer-events-auto" : "mx-auto max-w-7xl px-5 md:px-10"}>
          {title}
          {ready ? (
            <>
              <ol ref={words} className="mt-auto mb-0 grid list-none items-end p-0 md:my-auto md:items-center">
                {steps.map((s, i) => (
                  <li key={s.step} className={`col-start-1 row-start-1 max-w-[30rem] transition duration-500 ${now === i ? "" : `invisible opacity-0 ${i < now ? "-translate-y-8" : "translate-y-8"}`}`}>
                    <h3 className="m-0 max-w-[13ch] text-[clamp(1.6rem,3.6vw,3.5rem)] [@media(max-width:767px)_and_(min-height:740px)]:text-[2rem] leading-[1.02] font-medium tracking-[-0.04em] text-balance text-white">{s.step}</h3>
                    <p className="mt-4 mb-0 max-w-[36ch] text-lg text-[#dfe4f5] [@media(max-width:767px)_and_(max-height:739px)]:mt-2">{s.how}</p>
                    <p className="mt-3 mb-0 max-w-[36ch] text-hot [@media(max-width:767px)_and_(max-height:739px)]:hidden">{s.example}</p>
                  </li>
                ))}
              </ol>
              <div className="relative mt-6 flex items-center gap-2 border-0 border-t border-solid border-white/25 pt-3">
                <span ref={fill} aria-hidden="true" className="absolute inset-x-0 -top-px h-0.5 origin-left bg-white" />
                <nav aria-label="Steps" className="flex gap-1">
                  {steps.map((s, i) => (
                    <button key={s.step} type="button" aria-label={`Step ${i + 1}: ${s.step}`} aria-current={now === i || undefined} onClick={() => go(i)} className={`h-11 w-11 max-[359px]:w-9 cursor-pointer rounded-full border-0 font-medium transition-colors ${now === i ? "bg-white text-black" : "bg-[#151c3a] text-white hover:bg-signal"}`}>
                      {i + 1}
                    </button>
                  ))}
                </nav>
                <button type="button" onClick={() => scene.current?.mess()} className="ml-auto md:ml-3 whitespace-nowrap min-h-11 cursor-pointer rounded-full border-0 bg-[#151c3a] px-5 max-[359px]:px-3 font-medium text-white transition-colors hover:bg-signal">
                  Mess it up
                </button>
              </div>
            </>
          ) : (
            children
          )}
        </div>
      </div>
    </div>
  );
}
