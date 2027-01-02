"use client";

import dynamic from "next/dynamic";
import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import type { Stop } from "@/content/journey";
import { usePlay } from "./usePlay";

const SkyScene = dynamic(() => import("./SkyScene"), { ssr: false });
const pill = "inline-flex min-h-11 cursor-pointer items-center justify-center rounded-full border-0 px-5 font-medium no-underline transition-colors";

/**
 * The journey, flown. Scrolling carries the jet from one stop to the next: the
 * tangle ahead pulls into a ring, the jet goes through, the stop opens. Without
 * 3D the same stops are a plain list under the picture.
 */
export default function SkyPlay({ stops }: { stops: Stop[] }) {
  const host = useRef<HTMLDivElement>(null), fill = useRef<HTMLSpanElement>(null);
  // How far along the reader is, in stops: 2.5 is the middle of the third.
  const at = useRef(0);
  const play = usePlay(host, "900px");
  const [stop, setStop] = useState(0);
  // Going through a ring: the words step aside.
  const [between, setBetween] = useState(false);
  const n = stops.length;

  useEffect(() => {
    if (!play.ready) return;
    const read = () => {
      const b = host.current!.getBoundingClientRect();
      at.current = Math.min(n - 0.001, Math.max(0, (-b.top / (b.height - innerHeight)) * n));
      setStop(Math.floor(at.current));
      setBetween(at.current > 0.5 && Math.abs(at.current - Math.round(at.current)) < 0.13 && at.current < n - 0.5);
      fill.current!.style.transform = `scaleX(${at.current / n})`;
    };
    read();
    addEventListener("scroll", read, { passive: true });
    addEventListener("resize", read);
    return () => {
      removeEventListener("scroll", read);
      removeEventListener("resize", read);
    };
  }, [play.ready, n]);

  const go = (i: number) => {
    const el = host.current!;
    scrollTo({ top: el.getBoundingClientRect().top + scrollY + ((i + 0.5) / n) * (el.offsetHeight - innerHeight), behavior: "smooth" });
  };

  return (
    <div ref={host} data-sky data-play={play.ready || undefined} style={play.ready ? { height: `${n * 62 + 100}svh` } : undefined}>
      <div className={play.ready ? "sticky top-0 h-svh min-h-[34rem] overflow-hidden bg-[#0a1136]" : ""}>
        <div data-skystage className={`overflow-hidden bg-[#0a1136] ${play.ready ? "absolute inset-0" : "relative h-[min(86svh,56rem)]"}`}>
          <picture>
            <source media="(max-width: 767px)" srcSet="/play/sky-phone.webp" />
            <img src="/play/sky.webp" alt="A grey fighter jet above the clouds at dusk, heading for a huge orange tangle" loading="lazy" draggable={false} className={`absolute inset-0 h-full w-full object-cover transition-opacity duration-700 ${play.ready ? "opacity-0" : ""}`} />
          </picture>
          <div aria-hidden="true" className={`absolute inset-0 transition-opacity duration-700 ${play.ready ? "" : "opacity-0"}`}>
            {play.mount ? <SkyScene at={at} stops={n} onNext={() => go(Math.min(n - 1, Math.floor(at.current) + 1))} live={play.near} onLive={play.onReady} onLost={play.onLost} /> : null}
          </div>
          <div aria-hidden="true" className="pointer-events-none absolute inset-x-0 top-0 h-32 bg-linear-to-b from-ground to-transparent" />
          <div aria-hidden="true" className="pointer-events-none absolute inset-x-0 bottom-0 h-[62%] bg-linear-to-t from-ground from-5% via-ground/55 via-45% to-transparent" />
        </div>

        <div className={play.ready ? "pointer-events-none absolute inset-x-5 bottom-5 mx-auto max-w-[75rem] md:inset-x-10 md:bottom-20 [&_a]:pointer-events-auto [&_button]:pointer-events-auto" : "mx-auto max-w-[75rem] px-5 pt-16 md:px-10"}>
          <ol className={`m-0 list-none p-0 ${play.ready ? "grid items-end" : "grid gap-16"}`}>
            {stops.map((s, i) => (
              <li key={s.title} className={`text-white ${play.ready ? `col-start-1 row-start-1 transition duration-300 ${stop === i && !between ? "" : `invisible opacity-0 translate-y-6`}` : ""}`}>
                <p className="m-0 text-lg font-medium text-white md:text-xl">{s.when}</p>
                <h3 className="mt-2 mb-0 max-w-[16ch] text-[clamp(2.1rem,4.6vw,4.4rem)] leading-[0.98] font-medium tracking-[-0.045em] text-balance">{s.title}</h3>
                <p className="mt-4 mb-0 max-w-[46ch] text-lg text-[#dfe4f5]">{s.text}</p>
                <div className="mt-4 flex flex-wrap items-center gap-x-6 gap-y-3">
                  {s.value ? (
                    <p className="m-0 flex items-baseline gap-3">
                      <strong className="text-4xl font-medium tracking-[-0.04em] whitespace-nowrap md:text-5xl">{s.value}</strong>
                      <span className="max-w-[24ch] leading-snug">{s.label}</span>
                    </p>
                  ) : null}
                  {s.link ? (
                    <Link href={s.link.href} className={`${pill} bg-white text-black hover:bg-hot`}>
                      {s.link.text} <span aria-hidden="true">&nbsp;→</span>
                    </Link>
                  ) : null}
                </div>
              </li>
            ))}
          </ol>
          {play.ready ? (
            <nav aria-label="Stops on the journey" className="relative mt-7 border-0 border-t border-solid border-white/25 pt-1">
              <span ref={fill} aria-hidden="true" className="absolute inset-x-0 -top-px h-0.5 origin-left bg-white" />
              <ul className="m-0 flex list-none justify-between p-0 max-lg:hidden">
                {stops.map((s, i) => (
                  <li key={s.title}>
                    <button type="button" aria-current={stop === i || undefined} onClick={() => go(i)} className={`min-h-11 cursor-pointer border-0 bg-transparent px-2 font-medium whitespace-nowrap transition-colors hover:text-white ${stop === i ? "text-white" : "text-[#aab3d0]"}`}>
                      {s.when}
                    </button>
                  </li>
                ))}
              </ul>
              <div className="flex items-center justify-between text-white lg:hidden">
                <button type="button" aria-label="Previous stop" onClick={() => go(Math.max(0, stop - 1))} className="min-h-11 min-w-11 cursor-pointer border-0 bg-transparent text-left text-xl text-white">
                  ←
                </button>
                <span>
                  {stop + 1} of {n}
                </span>
                <button type="button" aria-label="Next stop" onClick={() => go(Math.min(n - 1, stop + 1))} className="min-h-11 min-w-11 cursor-pointer border-0 bg-transparent text-right text-xl text-white">
                  →
                </button>
              </div>
            </nav>
          ) : null}
        </div>
      </div>
    </div>
  );
}
