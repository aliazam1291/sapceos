"use client";

import dynamic from "next/dynamic";
import Link from "next/link";
import { useEffect, useRef, useState, type ReactNode } from "react";
import type { Picked } from "./HeroScene";
import { usePlay } from "./usePlay";

const HeroScene = dynamic(() => import("./HeroScene"), { ssr: false });

/** The first screen: the words, and his work floating beside them to grab. */
export default function HeroPlay({ children }: { children: ReactNode }) {
  const host = useRef<HTMLElement>(null);
  const play = usePlay(host);
  const [picked, setPicked] = useState<Picked>(null);

  useEffect(() => {
    if (!picked) return;
    const esc = (e: KeyboardEvent) => e.key === "Escape" && setPicked(null);
    addEventListener("keydown", esc);
    return () => removeEventListener("keydown", esc);
  }, [picked]);

  return (
    <section ref={host} data-section="Intro" data-play={play.ready || undefined} className="relative flex min-h-[calc(100svh-69px)] touch-pan-y items-end overflow-hidden select-none md:items-center">
      <picture aria-hidden="true" className={`pointer-events-none absolute inset-0 transition-opacity duration-500 ${play.ready ? "opacity-0" : ""}`}>
        <source media="(max-width: 767px)" srcSet="/play/hero-phone.webp" />
        <img src="/play/hero.webp" alt="" fetchPriority="high" className="absolute right-0 h-full w-full object-contain object-top md:object-right" />
      </picture>
      <div aria-hidden="true" className={`absolute inset-0 transition-opacity duration-500 ${play.ready ? "" : "opacity-0"}`}>
        {play.mount ? <HeroScene host={host} picked={picked} onPick={setPicked} live={play.near} onLive={play.onReady} onLost={play.onLost} /> : null}
      </div>
      {children}
      {play.ready ? (
        <div className="absolute top-3 right-5 z-20 text-right md:top-auto md:right-10 md:bottom-7">
          {picked ? (
            <p className="rounded-lg bg-black/80 px-4 py-2 text-neutral-200" role="status">
              <strong className="text-white">{picked.title}.</strong> {picked.what}.{" "}
              <Link href={picked.href} className="inline-block py-1 text-sky-300">
                See the project
              </Link>
            </p>
          ) : (
            <p className="pointer-events-none rounded-lg bg-black/70 px-3 py-1 text-neutral-300 max-md:sr-only">Grab anything and throw it. Click a screen to bring it closer.</p>
          )}
        </div>
      ) : null}
    </section>
  );
}
