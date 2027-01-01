"use client";

import dynamic from "next/dynamic";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useCallback, useEffect, useRef, useState, type KeyboardEvent, type PointerEvent } from "react";
import { problems } from "@/content/problems";
import { PAINTS } from "./paints";
import type { Drive } from "./RoadScene";
import { usePlay } from "./usePlay";

const RoadScene = dynamic(() => import("./RoadScene"), { ssr: false });
const pill = "inline-flex min-h-11 cursor-pointer items-center justify-center rounded-full border-0 px-5 font-medium no-underline transition-colors";
const quiet = "bg-[#151c3a] text-white hover:bg-[#26305c]";
const short = (name: string) => name.split(",")[0];
const KEYS: Record<string, string> = { ArrowUp: "go", KeyW: "go", ArrowDown: "stop", KeyS: "stop", ArrowLeft: "left", KeyA: "left", ArrowRight: "right", KeyD: "right", Space: "slide" };

/** Two notes a third apart, which is all a car horn is. */
let audio: AudioContext | undefined;
function horn() {
  audio ??= new AudioContext();
  const now = audio.currentTime, out = audio.createGain(), soft = audio.createBiquadFilter();
  soft.frequency.value = 1700;
  out.gain.setValueAtTime(0, now);
  out.gain.linearRampToValueAtTime(0.07, now + 0.02);
  out.gain.setValueAtTime(0.07, now + 0.22);
  out.gain.linearRampToValueAtTime(0, now + 0.32);
  out.connect(soft).connect(audio.destination);
  for (const f of [392, 494]) {
    const o = audio.createOscillator();
    o.type = "sawtooth";
    o.frequency.value = f;
    o.connect(out);
    o.start(now);
    o.stop(now + 0.34);
  }
}

/** The four projects: a switch from mess to sorted, and a car to visit them. */
export default function RoadPlay() {
  const host = useRef<HTMLDivElement>(null);
  const stage = useRef<HTMLDivElement>(null);
  const start = useRef<HTMLButtonElement>(null);
  const drive = useRef<Drive>({ stop: 0, on: false, gas: 0, steer: 0, slide: false, orbit: 0, hop: 0, paint: 0 });
  const held = useRef(new Set<string>());
  const touched = useRef(false);
  const play = usePlay(host, "900px");
  const router = useRouter();
  const [messy, setMessy] = useState(true);
  const [stop, setStop] = useState(0);
  const [driving, setDriving] = useState(false);
  const [sorted, setSorted] = useState<number[]>([]);
  const [paint, setPaint] = useState(0);
  const all = driving && sorted.length === problems.length;

  const letGo = useCallback(() => {
    held.current.clear();
    Object.assign(drive.current, { gas: 0, steer: 0, slide: false });
  }, []);
  const wheel = useCallback(
    (on: boolean) => {
      letGo();
      touched.current = true;
      drive.current.on = on;
      setMessy(false);
      setSorted([]);
      setDriving(on);
    },
    [letGo],
  );

  // Left alone, it sorts itself once so the change is not missed.
  useEffect(() => {
    if (!play.ready || !play.near) return;
    const t = setTimeout(() => touched.current || setMessy(false), 4200);
    return () => clearTimeout(t);
  }, [play.ready, play.near]);

  // Scrolling away hands the car back.
  useEffect(() => {
    if (!play.near && drive.current.on) wheel(false);
  }, [play.near, wheel]);
  useEffect(() => {
    if (!driving) return;
    stage.current!.focus({ preventScroll: true });
    stage.current!.scrollIntoView({ block: "center", behavior: "smooth" });
    addEventListener("blur", letGo);
    return () => removeEventListener("blur", letGo);
  }, [driving, letGo]);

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
  const honk = () => {
    drive.current.hop++;
    horn();
  };
  const leave = () => {
    wheel(false);
    requestAnimationFrame(() => start.current?.focus({ preventScroll: true }));
  };

  // The keys only steer while someone is driving, so the page still scrolls.
  const onKey = (e: KeyboardEvent, down: boolean) => {
    if (!driving || e.ctrlKey || e.metaKey || e.altKey) return;
    if (e.code === "Escape") return leave();
    if (e.code === "KeyH" && down && !e.repeat) return honk();
    const key = KEYS[e.code];
    if (!key || (e.code === "Space" && (e.target as HTMLElement).closest("button, a"))) return;
    e.preventDefault();
    const h = held.current;
    h[down ? "add" : "delete"](key);
    Object.assign(drive.current, { gas: +h.has("go") - +h.has("stop"), steer: +h.has("right") - +h.has("left"), slide: h.has("slide") });
  };

  // One finger or the mouse: hold to go and lean to steer. When nobody is
  // driving, the same drag walks round the car.
  const onDown = (e: PointerEvent) => {
    if (e.button || (e.target as HTMLElement).closest("button, a")) return;
    const id = e.pointerId, from = e.clientX;
    let last = from;
    if (driving) drive.current.gas = 1;
    const move = (m: globalThis.PointerEvent) => {
      if (m.pointerId !== id) return;
      if (drive.current.on) drive.current.steer = Math.max(-1, Math.min(1, (m.clientX - from) / 80));
      else {
        drive.current.orbit -= (m.clientX - last) * 0.007;
        if (Math.abs(m.clientX - from) > 6) touched.current = true;
      }
      last = m.clientX;
    };
    const up = (m: globalThis.PointerEvent) => {
      if (m.pointerId !== id) return;
      if (drive.current.on) Object.assign(drive.current, { gas: 0, steer: 0 });
      removeEventListener("pointermove", move);
      removeEventListener("pointerup", up);
      removeEventListener("pointercancel", up);
    };
    addEventListener("pointermove", move);
    addEventListener("pointerup", up);
    addEventListener("pointercancel", up);
  };
  const brake = (on: boolean) => () => void (drive.current.gas = on ? -1 : 0);

  return (
    <div ref={host} data-road data-play={play.ready || undefined}>
      <div
        ref={stage}
        role="group"
        aria-label="The road"
        tabIndex={-1}
        onKeyDown={(e) => onKey(e, true)}
        onKeyUp={(e) => onKey(e, false)}
        onPointerDown={onDown}
        className={`relative h-[min(82svh,54rem)] min-h-[32rem] overflow-hidden bg-[#0a1136] outline-none select-none ${play.ready && !driving ? "cursor-grab active:cursor-grabbing" : ""} ${driving ? "touch-none" : "touch-pan-y"}`}
      >
        <picture>
          <source media="(max-width: 767px)" srcSet="/play/road-phone.webp" />
          <img src="/play/road.webp" alt="An orange car on a wet city road at night, facing a lit sign for Mappls Shop that reads 4× collections" loading="lazy" draggable={false} className={`absolute inset-0 h-full w-full object-cover transition-opacity duration-700 ${play.ready ? "opacity-0" : ""}`} />
        </picture>
        <div aria-hidden="true" className={`absolute inset-0 transition-opacity duration-700 ${play.ready ? "" : "opacity-0"}`}>
          {play.mount ? (
            <RoadScene
              problems={problems}
              drive={drive}
              messy={messy}
              driving={driving}
              onStop={setStop}
              onOpen={(i) => router.push(problems[i].href)}
              onSorted={(i) => setSorted((s) => (s.includes(i) ? s : [...s, i]))}
              onHonk={honk}
              live={play.near}
              onLive={play.onReady}
              onLost={play.onLost}
            />
          ) : null}
        </div>
        <div aria-hidden="true" className="pointer-events-none absolute inset-x-0 top-0 h-32 bg-linear-to-b from-ground to-transparent" />
        <div aria-hidden="true" className="pointer-events-none absolute inset-x-0 bottom-0 h-56 bg-linear-to-t from-ground to-transparent" />
        {play.ready ? (
          <>
            {driving ? (
              <div className="pointer-events-none absolute inset-x-5 top-4 flex flex-col items-center gap-3 text-center md:top-6">
                <p role="status" className="m-0 rounded-full bg-[#0c1126] px-5 py-2.5 font-medium text-white">
                  {all ? "All four sorted" : sorted.length ? `${short(problems[sorted[sorted.length - 1]].name)} sorted. ${sorted.length} of ${problems.length}` : "Reach each sign to sort it"}
                </p>
                <span aria-hidden="true" className="flex gap-1.5">
                  {problems.map((p, i) => (
                    <span key={p.id} className={`h-1.5 w-10 rounded-full transition-colors duration-500 ${sorted.includes(i) ? "bg-white" : "bg-white/25"}`} />
                  ))}
                </span>
              </div>
            ) : (
              <div role="group" aria-label="Show the projects" className="absolute top-4 left-1/2 flex -translate-x-1/2 rounded-full bg-[#0c1126] p-1.5 md:top-6">
                {[true, false].map((m) => (
                  <button key={String(m)} type="button" aria-pressed={messy === m} onClick={() => sort(m)} className={`${pill} whitespace-nowrap ${messy === m ? "bg-white text-black" : "bg-transparent text-white hover:bg-[#1b2447]"}`}>
                    {m ? "The mess" : "Sorted"}
                  </button>
                ))}
              </div>
            )}

            <div role="group" aria-label="Paint the car" className={`absolute flex max-md:bottom-46 max-md:left-1/2 max-md:-translate-x-1/2 md:top-6 md:right-8 ${driving ? "max-md:hidden" : ""}`}>
              {PAINTS.map((p, i) => (
                <button
                  key={p.name}
                  type="button"
                  aria-pressed={paint === i}
                  aria-label={p.name}
                  onClick={() => {
                    drive.current.paint = i;
                    setPaint(i);
                  }}
                  className="grid size-11 cursor-pointer place-items-center border-0 bg-transparent p-0"
                >
                  <span className={`block size-6 rounded-full outline-2 outline-offset-3 outline-solid ${paint === i ? "outline-white" : "outline-transparent"}`} style={{ background: p.color, boxShadow: "inset 0 0 0 1px rgb(255 255 255 / 0.35)" }} />
                </button>
              ))}
            </div>

            <div className="pointer-events-none absolute inset-x-5 bottom-5 flex flex-col items-center gap-3 md:inset-x-10 md:bottom-8 [&_a]:pointer-events-auto [&_button]:pointer-events-auto">
              {driving ? (
                <>
                  {all ? (
                    <div className="flex flex-wrap justify-center gap-2">
                      <Link href="/contact" className={`${pill} bg-white text-black hover:bg-hot`}>
                        Bring me yours
                      </Link>
                      <button type="button" onClick={() => wheel(true)} className={`${pill} ${quiet}`}>
                        Drive again
                      </button>
                    </div>
                  ) : (
                    <p className="m-0 text-center text-white">
                      <span className="pointer-coarse:hidden">Arrow keys or W A S D to drive. Space to slide, H for the horn.</span>
                      <span className="hidden pointer-coarse:inline">Hold the road to go. Slide your finger to steer.</span>
                    </p>
                  )}
                  <div className="flex gap-2">
                    <button type="button" onPointerDown={brake(true)} onPointerUp={brake(false)} onPointerCancel={brake(false)} onPointerLeave={brake(false)} onContextMenu={(e) => e.preventDefault()} className={`${pill} ${quiet} touch-none pointer-fine:hidden!`}>
                      Brake
                    </button>
                    <button type="button" onClick={leave} className={`${pill} ${quiet}`}>
                      Stop driving
                    </button>
                  </div>
                </>
              ) : (
                <div className="flex w-full flex-col-reverse items-center gap-x-8 gap-y-2 lg:flex-row lg:justify-between">
                  <div className="flex flex-wrap justify-center gap-2 max-lg:mb-1 max-lg:order-last">
                    <button ref={start} type="button" onClick={() => wheel(true)} className={`${pill} bg-signal text-white hover:bg-white hover:text-black`}>
                      Take the wheel
                    </button>
                    <Link href={problems[stop].href} className={`${pill} bg-white text-black hover:bg-hot`}>
                      Open <span className="max-md:sr-only">&nbsp;{short(problems[stop].name)}</span>
                      <span aria-hidden="true">&nbsp;→</span>
                    </Link>
                  </div>
                  <div role="group" aria-label="Drive to" className="flex flex-wrap justify-center gap-2">
                    {problems.map((p, i) => (
                      <button key={p.id} type="button" aria-current={stop === i || undefined} onClick={() => go(i)} className={`${pill} max-md:px-4 ${stop === i ? "bg-[#3a4678] text-white" : quiet}`}>
                        {short(p.name)}
                      </button>
                    ))}
                  </div>
                </div>
              )}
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
