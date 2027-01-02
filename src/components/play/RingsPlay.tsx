"use client";

import dynamic from "next/dynamic";
import Image from "next/image";
import Link from "next/link";
import { useCallback, useEffect, useRef, useState, type ReactNode } from "react";
import type { Panel, Ring } from "@/content/rings";
import type { Hover } from "./RingsScene";
import LiveCover from "@/components/covers/LiveCover";
import { usePlay } from "./usePlay";

const RingsScene = dynamic(() => import("./RingsScene"), { ssr: false });
const pill = "inline-flex min-h-11 cursor-pointer items-center rounded-full border-0 px-5 font-medium no-underline transition-colors";

function Go({ panel, children, className }: { panel: Panel; children: ReactNode; className: string }) {
  return panel.href.startsWith("http") ? (
    <a href={panel.href} target="_blank" rel="noreferrer" className={className}>
      {children}
    </a>
  ) : (
    <Link href={panel.href} className={className}>
      {children}
    </Link>
  );
}

/** The first screen: rings of work from above, then from inside. */
export default function RingsPlay({ rings, children }: { rings: Ring[]; children: ReactNode }) {
  const host = useRef<HTMLElement>(null);
  const card = useRef<HTMLDivElement>(null);
  const dialog = useRef<HTMLDialogElement>(null), shut = useRef<HTMLButtonElement>(null);
  const play = usePlay(host);
  const [hover, setHover] = useState<Hover>(null);
  const [ring, setRing] = useState(-1);
  /** -1 is the grid of everything. */
  const [open, setOpen] = useState<number | null>(null);
  const [left, setLeft] = useState(false);
  const all = rings.flatMap((r) => r.panels);
  const shown = hover && rings[hover.ring].panels[hover.panel];
  const piece = open !== null && open >= 0 ? all[open] : null;

  const onOpen = useCallback((h: NonNullable<Hover>) => setOpen(h.ring * rings[0].panels.length + h.panel), [rings]);

  // The headline leaves as the camera starts down.
  useEffect(() => {
    const read = () => {
      const el = host.current!;
      setLeft(el.offsetHeight > innerHeight * 1.5 && -el.getBoundingClientRect().top > innerHeight * 0.22);
    };
    read();
    addEventListener("scroll", read, { passive: true });
    return () => removeEventListener("scroll", read);
  }, [play.ready]);

  useEffect(() => {
    const d = dialog.current!;
    if (open !== null && !d.open) d.showModal();
    if (open === null && d.open) d.close();
  }, [open]);

  const visit = (i: number) => {
    const el = host.current!;
    const top = el.getBoundingClientRect().top + scrollY;
    // The same stops the camera rests at (RingsScene).
    scrollTo({ top: top + (el.offsetHeight - innerHeight) * (0.43 + (0.54 * i) / (rings.length - 1)), behavior: "smooth" });
  };
  const step = (by: number) => setOpen((o) => (o === null ? o : (o + by + all.length) % all.length));

  return (
    <section
      ref={host}
      data-section="Intro"
      data-rings
      data-play={play.ready || undefined}
      data-left={(play.ready && left) || undefined}
      className={`group/hero relative ${play.ready ? "h-[620svh]" : ""}`}
      onPointerMove={(e) => {
        const c = card.current;
        if (!c) return;
        // On whichever side leaves his face clear.
        const x = e.clientX, middle = innerWidth / 2, right = x > innerWidth - 340 || (x < middle && x > Math.max(340, middle - 400));
        c.style.transform = `translate(${e.clientX + (right ? -320 : 22)}px, ${Math.min(e.clientY + 18, innerHeight - 150)}px)`;
      }}
    >
      <div data-stage className="sticky top-0 h-svh min-h-[36rem] touch-pan-y overflow-hidden select-none">
        <picture aria-hidden="true" className={`pointer-events-none absolute inset-0 transition-opacity duration-700 ${play.ready ? "opacity-0" : ""}`}>
          <source media="(max-width: 767px)" srcSet="/play/hero-phone.webp" />
          <img src="/play/hero.webp" alt="" fetchPriority="high" className="h-full w-full object-cover" />
        </picture>
        <div aria-hidden="true" className={`absolute inset-0 transition-opacity duration-700 ${play.ready ? "" : "opacity-0"}`}>
          {play.mount ? <RingsScene host={host} rings={rings} onHover={setHover} onOpen={onOpen} onRing={setRing} live={play.near && open === null} onLive={play.onReady} onLost={play.onLost} /> : null}
        </div>

        <div className="pointer-events-none absolute inset-0 transition duration-500 group-data-left/hero:invisible group-data-left/hero:scale-110 group-data-left/hero:opacity-0">
          <div aria-hidden="true" className="absolute inset-x-0 bottom-0 hidden h-1/2 bg-linear-to-t from-ground from-45% to-transparent md:max-xl:block" />
          {children}
        </div>

        {play.ready ? (
          <>
            <div aria-hidden="true" className={`pointer-events-none absolute inset-x-0 bottom-0 h-3/5 bg-linear-to-t from-ground from-15% to-transparent transition-opacity duration-500 ${ring < 0 ? "opacity-0" : ""}`} />
            <p aria-hidden="true" className="pointer-events-none absolute inset-x-0 bottom-10 text-center text-white transition-opacity group-data-left/hero:opacity-0 max-xl:hidden">
              Scroll to step inside
            </p>
            {rings.map((r, i) => (
              <div key={r.id} className={`pointer-events-none absolute bottom-50 left-5 transition duration-500 md:bottom-28 md:left-10 ${ring === i ? "" : "invisible translate-y-6 opacity-0"}`}>
                <h2 className="text-[clamp(2.75rem,7vw,7rem)] leading-[0.9] font-medium tracking-tighter text-white">{r.name}</h2>
                <p className="mt-3 flex flex-wrap items-center gap-x-4 text-lg text-white">
                  {r.text}
                  <Link href={r.href} className="pointer-events-auto inline-flex min-h-11 items-center font-medium text-white underline underline-offset-4">
                    See all
                  </Link>
                </p>
              </div>
            ))}
            <nav aria-label="Rings of work" className="absolute inset-x-5 bottom-5 max-md:bottom-22 flex flex-wrap transition-opacity max-xl:invisible max-xl:opacity-0 max-xl:group-data-left/hero:visible max-xl:group-data-left/hero:opacity-100 items-center gap-2 md:right-44 md:left-10 md:bottom-6">
              {rings.map((r, i) => (
                <button key={r.id} type="button" aria-current={ring === i || undefined} onClick={() => visit(i)} className={`${pill} max-md:px-4 ${ring === i ? "bg-white text-black" : "bg-[#151c3a] text-white hover:bg-signal"}`}>
                  {r.name}
                </button>
              ))}
              <button type="button" onClick={() => setOpen(-1)} className={`${pill} bg-signal text-white hover:bg-white hover:text-black max-md:px-4 md:ml-auto`}>
                All work
              </button>
            </nav>
            <div ref={card} aria-hidden="true" className={`pointer-events-none fixed top-0 left-0 z-20 w-72 rounded-xl bg-[#0c1126] p-4 text-white shadow-2xl transition-opacity duration-200 pointer-coarse:hidden ${shown && open === null ? "" : "opacity-0"}`}>
              <strong className="block text-xl leading-tight font-medium">{shown?.title}</strong>
              <span className="mt-1 block text-[#bcc3da]">{shown?.kind}. Click to open</span>
            </div>
          </>
        ) : null}
      </div>

      <dialog
        ref={dialog}
        aria-label={piece ? piece.title : "All work"}
        onClose={() => setOpen(null)}
        onClick={(e) => e.target === e.currentTarget && setOpen(null)}
        onKeyDown={(e) => {
          if (!piece) return;
          if (e.key === "ArrowRight") step(1);
          if (e.key === "ArrowLeft") step(-1);
        }}
        className="m-auto max-h-[94svh] w-[min(72rem,94vw)] max-w-none overflow-y-auto overscroll-contain rounded-2xl border-0 bg-[#0c0f1b] p-5 text-[#bcc3da] backdrop:bg-black/80 md:p-8"
      >
        {open !== null ? (
          <>
            <div className="sticky top-0 z-10 mb-5 flex flex-wrap items-center gap-2">
              {piece ? (
                <>
                  <button type="button" onClick={() => step(-1)} className={`${pill} bg-[#1b2447] text-white hover:bg-signal`} aria-label="Previous piece">
                    ←
                  </button>
                  <button type="button" onClick={() => step(1)} className={`${pill} bg-[#1b2447] text-white hover:bg-signal`} aria-label="Next piece">
                    →
                  </button>
                  <button type="button" onClick={() => setOpen(-1)} className={`${pill} bg-[#1b2447] text-white hover:bg-signal`}>
                    All work
                  </button>
                </>
              ) : null}
              <button ref={shut} type="button" autoFocus onClick={() => setOpen(null)} className={`${pill} ml-auto bg-white text-black hover:bg-hot`}>
                Close
              </button>
            </div>
            {/* One set after another on the same stage. */}
            {piece && piece.full.startsWith("/covers/") ? (
              <div className="mx-auto w-full max-w-[calc(58svh*1.507)]">
                <LiveCover src={piece.full} alt="" />
              </div>
            ) : piece ? (
              <div key={piece.id} className="rings-rise relative aspect-[1200/796] max-h-[58svh] w-full overflow-hidden rounded-xl bg-[#060810]">
                <Image src={piece.full} alt="" fill sizes="(max-width: 1200px) 94vw, 1150px" className="object-contain" />
              </div>
            ) : null}
            {piece ? (
              <article key={piece.id} className="rings-rise">
                <div className="mt-6 grid gap-x-12 gap-y-4 md:grid-cols-2">
                  <div>
                    <h2 className="text-4xl leading-none font-medium tracking-tight text-white md:text-5xl">{piece.title}</h2>
                    <p className="mt-3">{piece.kind}</p>
                  </div>
                  <div>
                    <p className="text-lg text-white">{piece.line}</p>
                    <Go panel={piece} className={`${pill} mt-5 bg-signal text-white hover:bg-white hover:text-black`}>
                      {piece.kind === "Free tool" ? "Use it" : piece.href.startsWith("http") ? "See it live" : "Read about it"}
                    </Go>
                  </div>
                </div>
              </article>
            ) : (
              rings.map((r, ri) => (
                <section key={r.id} className="mb-10">
                  <h2 className="mb-4 text-3xl font-medium tracking-tight text-white">{r.name}</h2>
                  <ul className="grid list-none grid-cols-2 gap-4 p-0 md:grid-cols-3">
                    {r.panels.map((p, pi) => (
                      <li key={p.id}>
                        <button type="button" onClick={() => (setOpen(ri * r.panels.length + pi), shut.current?.focus())} className="group/p block w-full cursor-pointer border-0 bg-transparent p-0 text-left text-white">
                          <Image src={p.img} alt="" width={800} height={530} sizes="(max-width: 768px) 45vw, 360px" className="block h-auto w-full rounded-lg" />
                          <span className="mt-2 block font-medium group-hover/p:underline">{p.title}</span>
                        </button>
                      </li>
                    ))}
                  </ul>
                </section>
              ))
            )}
          </>
        ) : null}
      </dialog>
    </section>
  );
}
