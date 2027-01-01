"use client";

import dynamic from "next/dynamic";
import Link from "next/link";
import { useEffect, useRef, useState, type ReactNode } from "react";
import type { Picked } from "./HeroScene";
import { usePlay } from "./usePlay";

const HeroScene = dynamic(() => import("./HeroScene"), { ssr: false });

const rows = [
  { href: "/missions", title: "Products", text: "Shipped and in use" },
  { href: "/studio", title: "Design", text: "Brands, websites, interfaces" },
  { href: "/tools", title: "Free tools", text: "No sign-up. Take one" },
];

/**
 * The whole idea in one move: everything he has made floats about in a mess,
 * and scrolling (or the button) sorts it into three rows that are the way in.
 */
export default function HeroPlay({ children }: { children: ReactNode }) {
  const host = useRef<HTMLElement>(null);
  const play = usePlay(host);
  const [picked, setPicked] = useState<Picked>(null);
  const [point, setPoint] = useState<Picked>(null);
  const [sorted, setSorted] = useState(false);

  useEffect(() => {
    const read = () => {
      const el = host.current!;
      const run = el.offsetHeight - innerHeight;
      const now = run > innerHeight * 0.5 && -el.getBoundingClientRect().top / run > 0.22;
      setSorted((was) => {
        if (was !== now) setPicked(null);
        return now;
      });
    };
    read();
    addEventListener("scroll", read, { passive: true });
    return () => removeEventListener("scroll", read);
  }, [play.ready]);

  useEffect(() => {
    if (!picked) return;
    const esc = (e: KeyboardEvent) => e.key === "Escape" && setPicked(null);
    addEventListener("keydown", esc);
    return () => removeEventListener("keydown", esc);
  }, [picked]);

  const swap = () => {
    const el = host.current!;
    const top = el.getBoundingClientRect().top + scrollY;
    scrollTo({ top: sorted ? 0 : top + (el.offsetHeight - innerHeight) * 0.6, behavior: "smooth" });
  };
  const shown = picked ?? point;

  return (
    <section ref={host} data-section="Intro" data-play={play.ready || undefined} data-sorted={sorted || undefined} className={`group/hero relative ${play.ready ? "h-[250svh]" : ""}`}>
      <div data-stage className="sticky top-0 flex h-[calc(100svh-69px)] min-h-[34rem] touch-pan-y items-end overflow-hidden select-none max-md:h-[calc(100svh-101px)] md:items-center">
        <picture aria-hidden="true" className={`pointer-events-none absolute inset-0 transition-opacity duration-500 ${play.ready ? "opacity-0" : ""}`}>
          <source media="(max-width: 767px)" srcSet="/play/hero-phone.webp" />
          <img src="/play/hero.webp" alt="" fetchPriority="high" className="absolute right-0 h-full w-full object-contain object-top md:object-right" />
        </picture>
        <div aria-hidden="true" className={`absolute inset-0 transition-opacity duration-500 ${play.ready ? "" : "opacity-0"}`}>
          {play.mount ? <HeroScene host={host} picked={picked} onPick={setPicked} onPoint={setPoint} sorted={sorted} live={play.near} onLive={play.onReady} onLost={play.onLost} /> : null}
        </div>
        <div className="w-full transition duration-500 group-data-sorted/hero:invisible group-data-sorted/hero:-translate-y-8 group-data-sorted/hero:opacity-0">{children}</div>
        {play.ready ? (
          <>
            <ul className="pointer-events-none invisible absolute inset-0 mx-auto grid w-full max-w-[100rem] list-none grid-rows-3 p-0 pb-20 opacity-0 transition duration-500 group-data-sorted/hero:visible group-data-sorted/hero:opacity-100">
              {rows.map((r) => (
                <li key={r.href} className="flex border-0 border-b border-solid border-white/15 px-5 max-md:pt-3 md:items-center md:px-10">
                  <Link href={r.href} className="group/row pointer-events-auto block h-fit text-white no-underline max-md:flex max-md:w-full max-md:items-baseline max-md:justify-between">
                    <strong className="block text-[clamp(2rem,5.6vw,5.5rem)] leading-none font-semibold tracking-tighter group-hover/row:text-hot">{r.title}</strong>
                    <span className="mt-3 block text-lg text-neutral-300">{r.text}</span>
                  </Link>
                </li>
              ))}
            </ul>
            <div className="pointer-events-none absolute inset-x-5 bottom-4 z-20 flex flex-wrap items-center justify-end gap-3 max-md:top-3 max-md:bottom-auto max-md:group-data-sorted/hero:top-auto max-md:group-data-sorted/hero:bottom-3 md:inset-x-10">
              {shown ? (
                <p className="rounded-lg bg-black/85 px-4 py-2 text-neutral-200" role={picked ? "status" : undefined}>
                  <strong className="text-white">{shown.title}.</strong> {shown.what}.{" "}
                  {picked ? (
                    <Link href={picked.href} className="pointer-events-auto inline-block py-1 text-hot">
                      Open it
                    </Link>
                  ) : null}
                </p>
              ) : null}
              <button type="button" onClick={swap} className="pointer-events-auto min-h-12 cursor-pointer rounded-full border-0 bg-hot px-6 font-semibold text-black transition-colors hover:bg-white">
                {sorted ? "Mess it up again" : "Sort this mess"}
              </button>
            </div>
          </>
        ) : null}
      </div>
    </section>
  );
}
