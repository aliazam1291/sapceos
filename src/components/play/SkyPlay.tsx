"use client";

import dynamic from "next/dynamic";
import Link from "next/link";
import { useCallback, useEffect, useRef, useState } from "react";
import { problems } from "@/content/problems";
import { Results } from "./Stops";
import { usePlay } from "./usePlay";

const SkyScene = dynamic(() => import("./SkyScene"), { ssr: false });
const pill = "inline-flex min-h-11 cursor-pointer items-center justify-center rounded-full border-0 px-5 font-medium no-underline transition-colors";
const short = (name: string) => name.split(",")[0];

/** The four projects as four tangles in the sky: sort one and the jet flies through what it becomes. */
export default function SkyPlay() {
  const host = useRef<HTMLDivElement>(null);
  const play = usePlay(host, "900px");
  const [stop, setStop] = useState(0);
  const [sorted, setSorted] = useState(false);
  const [through, setThrough] = useState(false);
  const touched = useRef(false);
  const p = problems[stop];

  const sort = useCallback(() => {
    touched.current = true;
    setSorted(true);
  }, []);
  const go = (i: number) => {
    touched.current = true;
    setStop(i);
    setSorted(false);
    setThrough(false);
  };
  // Left alone, the first one sorts itself, so the change is not missed.
  useEffect(() => {
    if (!play.ready || !play.near) return;
    const t = setTimeout(() => touched.current || setSorted(true), 5000);
    return () => clearTimeout(t);
  }, [play.ready, play.near]);

  return (
    <div ref={host} data-sky data-play={play.ready || undefined}>
      <div role="group" aria-label="Four problems to sort" className="relative h-[min(86svh,56rem)] min-h-[34rem] overflow-hidden bg-[#0a1136] select-none">
        <picture>
          <source media="(max-width: 767px)" srcSet="/play/sky-phone.webp" />
          <img src="/play/sky.webp" alt="A grey fighter jet above the clouds at dusk, heading for a huge orange tangle" loading="lazy" draggable={false} className={`absolute inset-0 h-full w-full object-cover transition-opacity duration-700 ${play.ready ? "opacity-0" : ""}`} />
        </picture>
        <div aria-hidden="true" className={`absolute inset-0 transition-opacity duration-700 ${play.ready ? "" : "opacity-0"}`}>
          {play.mount ? <SkyScene stop={stop} sorted={sorted} onSort={sort} onThrough={() => setThrough(true)} live={play.near} onLive={play.onReady} onLost={play.onLost} /> : null}
        </div>
        <div aria-hidden="true" className="pointer-events-none absolute inset-x-0 top-0 h-32 bg-linear-to-b from-ground to-transparent" />
        <div aria-hidden="true" className="pointer-events-none absolute inset-x-0 bottom-0 h-80 bg-linear-to-t from-ground to-transparent" />
        {play.ready ? (
          <div className="pointer-events-none absolute inset-x-5 bottom-5 mx-auto max-w-[75rem] md:inset-x-10 md:bottom-8 [&_a]:pointer-events-auto [&_button]:pointer-events-auto">
            <div aria-live="polite">
              {through ? (
                <div key={`${p.id}-done`} className="rings-rise text-white">
                  <p className="m-0 text-[clamp(4rem,11vw,9.5rem)] leading-[0.85] font-medium tracking-[-0.055em]">{p.value}</p>
                  <p className="mt-4 mb-0 max-w-[36ch] text-lg md:text-xl">{p.label}</p>
                </div>
              ) : (
                <p key={p.id} className="rings-rise m-0 max-w-[17ch] text-[clamp(1.9rem,4vw,3.6rem)] leading-[1.02] font-medium tracking-[-0.04em] text-balance text-white">{p.problem}</p>
              )}
            </div>
            <div className="mt-6 flex flex-wrap items-center justify-between gap-3">
              <div className="flex flex-wrap gap-2">
                {through ? (
                  <>
                    <button type="button" onClick={() => go((stop + 1) % problems.length)} className={`${pill} bg-signal text-white hover:bg-white hover:text-black`}>
                      Next mess
                    </button>
                    <Link href={p.href} className={`${pill} bg-white text-black hover:bg-hot`}>
                      How I did it <span aria-hidden="true">&nbsp;→</span>
                    </Link>
                  </>
                ) : (
                  <button type="button" onClick={sort} aria-disabled={sorted} className={`${pill} ${sorted ? "bg-[#26305c] text-white" : "bg-signal text-white hover:bg-white hover:text-black"}`}>
                    {sorted ? "Sorting…" : "Sort it"}
                  </button>
                )}
              </div>
              <div role="group" aria-label="Choose a problem" className="flex flex-wrap gap-2">
                {problems.map((q, i) => (
                  <button key={q.id} type="button" aria-current={stop === i || undefined} onClick={() => go(i)} className={`${pill} max-md:px-4 ${stop === i ? "bg-white text-black" : "bg-[#151c3a] text-white hover:bg-[#26305c]"}`}>
                    {short(q.name)}
                  </button>
                ))}
              </div>
            </div>
          </div>
        ) : null}
      </div>

      <div data-stop className="mx-auto w-full max-w-7xl px-5 pt-28 md:px-10 md:pt-44">
        <Results
          items={problems.map((q) => ({
            key: q.id,
            value: q.value,
            label: q.label,
            children: (
              <>
                <h3 className="mt-6 text-2xl leading-tight font-semibold text-white">{q.problem}</h3>
                <p className="mt-3 mb-4 text-neutral-300">{q.did}</p>
                <Link href={q.href} className="mt-auto inline-flex min-h-11 items-center gap-2 font-medium text-hot no-underline hover:underline">
                  {q.name} <span aria-hidden="true">→</span>
                </Link>
              </>
            ),
          }))}
        />
      </div>
    </div>
  );
}
