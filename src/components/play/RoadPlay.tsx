"use client";

import dynamic from "next/dynamic";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { problems } from "@/content/problems";
import type { Drive } from "./RoadScene";
import { usePlay } from "./usePlay";

const RoadScene = dynamic(() => import("./RoadScene"), { ssr: false });
const pill = "inline-flex min-h-11 cursor-pointer items-center rounded-full border-0 px-5 font-medium transition-colors";
const short = (name: string) => name.split(",")[0];

/** The four projects: a switch from mess to sorted, and a car to visit them. */
export default function RoadPlay() {
  const host = useRef<HTMLDivElement>(null);
  const drive = useRef<Drive>({ stop: 0, hold: false });
  const touched = useRef(false);
  const play = usePlay(host, "900px");
  const router = useRouter();
  const [messy, setMessy] = useState(true);
  const [stop, setStop] = useState(0);

  // Left alone, it sorts itself once so the change is not missed.
  useEffect(() => {
    if (!play.ready || !play.near) return;
    const t = setTimeout(() => touched.current || setMessy(false), 3800);
    return () => clearTimeout(t);
  }, [play.ready, play.near]);

  const sort = (to: boolean) => {
    touched.current = true;
    setMessy(to);
  };
  const go = (i: number) => {
    touched.current = true;
    setMessy(false);
    drive.current.stop = i;
    setStop(i);
  };
  const hold = (on: boolean) => {
    if (on) {
      touched.current = true;
      setMessy(false);
    }
    drive.current.hold = on;
  };

  return (
    <div ref={host} data-road data-play={play.ready || undefined}>
      <div className="relative h-[min(82svh,54rem)] min-h-[32rem] overflow-hidden bg-[#0a1136]">
        <picture aria-hidden="true">
          <source media="(max-width: 767px)" srcSet="/play/road-phone.webp" />
          <img src="/play/road.webp" alt="" loading="lazy" className={`absolute inset-0 h-full w-full object-cover transition-opacity duration-700 ${play.ready ? "opacity-0" : ""}`} />
        </picture>
        <div aria-hidden="true" className={`absolute inset-0 transition-opacity duration-700 ${play.ready ? "" : "opacity-0"}`}>
          {play.mount ? <RoadScene problems={problems} drive={drive} messy={messy} onStop={setStop} onOpen={(i) => router.push(problems[i].href)} live={play.near} onLive={play.onReady} onLost={play.onLost} /> : null}
        </div>
        <div aria-hidden="true" className="pointer-events-none absolute inset-x-0 top-0 h-32 bg-linear-to-b from-ground to-transparent" />
        <div aria-hidden="true" className="pointer-events-none absolute inset-x-0 bottom-0 h-40 bg-linear-to-t from-ground to-transparent" />
        {play.ready ? (
          <>
            <div role="group" aria-label="Show the projects" className="absolute top-4 left-1/2 flex -translate-x-1/2 rounded-full bg-[#0c1126] p-1.5 md:top-6">
              {[true, false].map((m) => (
                <button key={String(m)} type="button" aria-pressed={messy === m} onClick={() => sort(m)} className={`${pill} whitespace-nowrap ${messy === m ? "bg-white text-black" : "bg-transparent text-white hover:bg-[#1b2447]"}`}>
                  {m ? "The mess" : "Sorted"}
                </button>
              ))}
            </div>
            <div className="absolute inset-x-5 bottom-5 flex flex-wrap justify-center gap-2 md:inset-x-10 md:bottom-8">
              {problems.map((p, i) => (
                <button key={p.id} type="button" aria-current={stop === i || undefined} onClick={() => go(i)} className={`${pill} max-md:px-4 ${stop === i ? "bg-white text-black" : "bg-[#151c3a] text-white hover:bg-signal"}`}>
                  {short(p.name)}
                </button>
              ))}
              <button
                type="button"
                className={`${pill} touch-none bg-signal text-white select-none hover:bg-white hover:text-black max-md:px-4`}
                onPointerDown={(e) => {
                  e.currentTarget.setPointerCapture(e.pointerId);
                  hold(true);
                }}
                onPointerUp={() => hold(false)}
                onPointerCancel={() => hold(false)}
                onContextMenu={(e) => e.preventDefault()}
                onKeyDown={(e) => (e.key === " " || e.key === "Enter") && hold(true)}
                onKeyUp={() => hold(false)}
                onBlur={() => hold(false)}
              >
                Hold to drive
              </button>
            </div>
          </>
        ) : null}
      </div>

      <ul data-stop className="mx-auto grid w-full max-w-7xl list-none gap-x-8 gap-y-12 px-5 pt-28 md:pt-40 md:grid-cols-2 md:px-10 lg:grid-cols-4">
        {problems.map((p, i) => (
          <li key={p.id} className={`flex flex-col border-0 border-t-2 border-solid pt-5 transition-colors duration-500 ${play.ready && stop === i ? "border-signal" : "border-white/20"}`}>
            <strong className="text-5xl leading-none font-semibold tracking-tighter text-white">{p.value}</strong>
            <span className="mt-2 text-neutral-200">{p.label}</span>
            <h3 className="mt-6 text-2xl leading-tight font-semibold text-white">{p.problem}</h3>
            <p className="mt-3 mb-4 text-neutral-300">{p.did}</p>
            <Link href={p.href} className="mt-auto inline-flex min-h-11 items-center gap-2 font-medium text-hot no-underline hover:underline">
              {p.name} <span aria-hidden="true">→</span>
            </Link>
          </li>
        ))}
      </ul>
    </div>
  );
}
