"use client";

import dynamic from "next/dynamic";
import Image from "next/image";
import Link from "next/link";
import { useCallback, useEffect, useRef, useState, type ReactNode } from "react";
import { usePlay } from "@/components/play/usePlay";
import type { Target, Wave } from "@/content/flight";
import { juno } from "@/content/juno";
import type { Controls, FlyEvent, Phase } from "./FlyScene";
import type { FlightSound, Noise } from "./sound";

const FlyScene = dynamic(() => import("./FlyScene"), { ssr: false });
const pill = "inline-flex min-h-12 cursor-pointer items-center justify-center rounded-full border-0 px-6 font-semibold no-underline transition-colors";
const white = `${pill} bg-white text-black hover:bg-hot`;
const dark = `${pill} bg-[#151c3a] text-white hover:bg-signal`;
const soft = `${pill} bg-[#2a3566] text-white hover:bg-signal`;
const KEYS: Record<string, string> = { ArrowLeft: "left", KeyA: "left", ArrowRight: "right", KeyD: "right", ArrowUp: "up", KeyW: "up", ArrowDown: "down", KeyS: "down" };
const BEST = "ali:fly-best";
const clock = (s: number) => `${Math.floor(s / 60)}:${String(Math.floor(s % 60)).padStart(2, "0")}`;

/** The game: shoot down twelve jets, each carrying a piece of work, then sort the big mess. */
export default function FlyPlay({ waves, actions, children }: { waves: Wave[]; actions: ReactNode; children: ReactNode }) {
  const host = useRef<HTMLDivElement>(null), stage = useRef<HTMLDivElement>(null), done = useRef<HTMLHeadingElement>(null), resume = useRef<HTMLButtonElement>(null);
  const touch = useRef({ x: 0, y: 0 }), count = useRef(0);
  const play = usePlay(host);
  const controls = useRef<Controls>({ phase: "ready", wave: -1, paused: false, aim: { x: 0, y: 0 }, keys: new Set(), fire: false, auto: false, reticle: useRef(null), lock: useRef(null) });
  const sound = useRef<FlightSound | null>(null);
  const [phase, setPhase] = useState<Phase>("ready");
  const [wave, setWave] = useState(-1);
  const [down, setDown] = useState<Target[]>([]);
  const [card, setCard] = useState<Target | null>(null);
  const [shield, setShield] = useState(5);
  const [hits, setHits] = useState(0);
  const [paused, setPaused] = useState(false);
  const [loud, setLoud] = useState(false);
  const [lines, setLines] = useState<string[]>([]);
  const [time, setTime] = useState(0);
  const [best, setBest] = useState(0);
  const total = waves.reduce((n, w) => n + w.targets.length, 0);
  const playing = phase !== "ready";
  const flying = playing && phase !== "over";

  /** Steps of the story that come a moment later; pausing holds them. */
  const later = useRef<{ in: number; go: () => void }[]>([]);
  const after = (seconds: number, go: () => void) => later.current.push({ in: seconds, go });
  const say = useCallback((next: string[], now = false) => setLines((l) => (now ? next : [...l, ...next])), []);
  const move = (p: Phase, w: number) => {
    controls.current.phase = p;
    controls.current.wave = w;
    setPhase(p);
    setWave(w);
  };

  const start = (withSound: boolean) => {
    const c = controls.current;
    c.auto = matchMedia("(pointer: coarse)").matches;
    c.aim = { x: 0, y: 0 };
    c.fire = false;
    later.current = [];
    count.current = 0;
    setDown([]);
    setCard(null);
    setShield(5);
    setHits(0);
    setTime(0);
    setLoud(withSound);
    if (withSound && !sound.current) import("./sound").then((m) => (sound.current = m.flightSound()));
    move("wave", -1);
    say([...juno.boot(new Date().getHours()), c.auto ? juno.how.touch : juno.how.mouse, waves[0].intro], true);
    after(9, () => move("wave", 0));
    stage.current!.focus();
    // The pictures, ready before they are needed.
    waves.forEach((x) => x.targets.forEach((t) => (new window.Image().src = t.img)));
  };
  const quit = () => {
    later.current = [];
    setLines([]);
    setPaused(false);
    setLoud(false);
    move("ready", -1);
  };

  const onEvent = useCallback(
    (e: FlyEvent) => {
      const w = controls.current.wave;
      if (e.type === "down") {
        const t = waves[w].targets[e.slot];
        setCard(t);
        count.current++;
        setDown((d) => [...d, t]);
        if (count.current === waves.slice(0, w + 1).reduce((n, x) => n + x.targets.length, 0))
          after(4, () => {
            const last = w + 1 === waves.length;
            say(last ? juno.boss : [waves[w + 1].intro], true);
            if (last) setCard(null);
            move(last ? "boss" : "wave", last ? w : w + 1);
          });
        say([t.report], true);
      }
      if (e.type === "knot") {
        say([juno.knot[3 - e.left]], true);
        if (!e.left) {
          move("sorted", w);
          after(1.6, () => say([juno.end[0]], true));
        }
      }
      if (e.type === "hit") {
        setHits((h) => h + 1);
        setShield(e.shield);
        say([e.shield > 0 ? juno.hit[e.shield % juno.hit.length] : juno.down], true);
        if (e.shield <= 0) after(1.2, () => setShield(5));
      }
      if (e.type === "through") {
        say([juno.end[1]], true);
        move("over", w);
      }
    },
    [waves, say],
  );
  const onNoise = useCallback((n: Noise | number) => (typeof n === "number" ? sound.current?.engine(n) : sound.current?.play(n)), []);

  // The clock runs the story and the time.
  useEffect(() => {
    if (!playing || paused) return;
    const id = setInterval(() => {
      if (controls.current.phase !== "over") setTime((t) => t + 0.1);
      const due = later.current.filter((l) => (l.in -= 0.1) <= 0);
      later.current = later.current.filter((l) => l.in > 0);
      due.forEach((l) => l.go());
    }, 100);
    return () => clearInterval(id);
  }, [playing, paused]);

  // Juno, one line at a time: read on screen, and aloud when sound is on.
  const line = lines[0];
  useEffect(() => {
    if (!line || paused) return;
    let voice: SpeechSynthesisUtterance | null = null;
    if (loud && "speechSynthesis" in window) {
      voice = new SpeechSynthesisUtterance(line);
      const all = speechSynthesis.getVoices().filter((v) => v.lang.startsWith("en"));
      voice.voice = all.find((v) => /sonia|libby|hazel|google uk english female/i.test(v.name)) ?? all.find((v) => v.lang === "en-GB") ?? all[0] ?? null;
      voice.rate = 1.08;
      speechSynthesis.cancel();
      speechSynthesis.speak(voice);
    }
    const id = setTimeout(() => setLines((l) => (l[0] === line ? l.slice(1) : l)), 1100 + line.length * 52);
    return () => {
      clearTimeout(id);
      if (voice) speechSynthesis.cancel();
    };
  }, [line, paused, loud]);

  useEffect(() => {
    controls.current.paused = paused;
    controls.current.keys.clear();
    controls.current.fire = false;
    if (paused) resume.current?.focus();
  }, [paused]);
  useEffect(() => sound.current?.hush(paused || !loud || !playing), [paused, loud, playing]);
  useEffect(() => () => sound.current?.stop(), []);

  // The game fills the window, and the page behind it holds still.
  useEffect(() => {
    if (!playing) return;
    const c = controls.current, root = document.documentElement;
    root.style.overflow = "hidden";
    const key = (e: KeyboardEvent) => {
      const k = KEYS[e.code], on = e.type === "keydown";
      if (c.phase === "over") return;
      if (on && !e.repeat && (e.code === "Escape" || e.code === "KeyP")) return setPaused((p) => !p);
      if (c.paused) return;
      // Space on a button presses it.
      if (e.code === "Space" && !(e.target instanceof HTMLButtonElement)) c.fire = on;
      else if (k) c.keys[on ? "add" : "delete"](k);
      else return;
      e.preventDefault();
    };
    const away = () => document.hidden && c.phase !== "over" && setPaused(true);
    const up = () => (c.fire = false);
    addEventListener("keydown", key);
    addEventListener("keyup", key);
    addEventListener("pointerup", up);
    document.addEventListener("visibilitychange", away);
    return () => {
      root.style.overflow = "";
      removeEventListener("keydown", key);
      removeEventListener("keyup", key);
      removeEventListener("pointerup", up);
      document.removeEventListener("visibilitychange", away);
    };
  }, [playing]);

  useEffect(() => {
    if (phase !== "over") return;
    done.current?.focus();
    const was = Number(localStorage.getItem(BEST)) || Infinity;
    setBest(Math.min(was, time));
    if (time < was) localStorage.setItem(BEST, String(time));
    // Only the time it ended with.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [phase]);

  return (
    <div ref={host} data-play={play.ready || undefined} className="relative h-[calc(100svh-4.25rem)] min-h-[34rem]">
      <div
        ref={stage}
        tabIndex={-1}
        data-stage
        aria-label={playing ? "The game" : undefined}
        role={playing ? "application" : undefined}
        className={`overflow-hidden bg-ground text-white outline-none select-none ${playing ? "fixed inset-0 z-[100] touch-none" : "absolute inset-0"} ${flying && !paused ? "pointer-fine:cursor-none" : ""}`}
        onPointerDown={(e) => {
          touch.current = { x: e.clientX, y: e.clientY };
          if (e.pointerType === "mouse" && !(e.target as Element).closest("button,a")) controls.current.fire = true;
        }}
        onPointerMove={(e) => {
          const a = controls.current.aim, b = e.currentTarget;
          if (e.pointerType === "mouse") {
            a.x = (e.clientX / b.clientWidth) * 2 - 1;
            a.y = 1 - (e.clientY / b.clientHeight) * 2;
          } else {
            a.x = Math.max(-0.95, Math.min(0.95, a.x + ((e.clientX - touch.current.x) / b.clientWidth) * 2.6));
            a.y = Math.max(-0.8, Math.min(0.85, a.y - ((e.clientY - touch.current.y) / b.clientHeight) * 3.4));
            touch.current = { x: e.clientX, y: e.clientY };
          }
        }}
      >
        <picture aria-hidden="true" className={`pointer-events-none absolute inset-0 transition-opacity duration-700 ${play.ready ? "opacity-0" : ""}`}>
          <source media="(max-width: 767px)" srcSet="/play/fly-phone.webp" />
          <img src="/play/fly.webp" alt="" fetchPriority="high" className="h-full w-full object-cover" />
        </picture>
        <div aria-hidden="true" className={`absolute inset-0 transition-opacity duration-700 ${play.ready ? "" : "opacity-0"}`}>
          {play.mount ? <FlyScene controls={controls} live={play.near || playing} onEvent={onEvent} onNoise={onNoise} onLive={play.onReady} onLost={play.onLost} /> : null}
        </div>

        {phase === "ready" ? (
          <div className="absolute inset-x-5 bottom-8 md:inset-x-10 md:top-0 md:bottom-0 md:grid md:max-w-[38rem] md:content-center">
            {children}
            <div className="mt-7 flex min-h-12 flex-wrap gap-3">
              {play.ready ? (
                <>
                  <button type="button" onClick={() => start(true)} className={white}>
                    Take off with sound
                  </button>
                  <button type="button" onClick={() => start(false)} className={dark}>
                    Without sound
                  </button>
                </>
              ) : (
                <a href="#manifest" className={dark}>
                  Just show me the work
                </a>
              )}
            </div>
          </div>
        ) : null}

        {flying ? (
          <>
            <div ref={controls.current.reticle} aria-hidden="true" className="pointer-events-none absolute top-0 left-0 opacity-0 transition-opacity">
              <svg viewBox="-30 -30 60 60" className="-mt-[30px] -ml-[30px] h-[60px] w-[60px] overflow-visible" fill="none" stroke="#fff" strokeWidth="2">
                <circle r="2" fill="#fff" stroke="none" />
                <path d="M-26 0h12M26 0h-12M0-26v12M0 26v-12" />
              </svg>
            </div>
            <div ref={controls.current.lock} aria-hidden="true" className="pointer-events-none absolute top-0 left-0 opacity-0">
              <div className="-mt-11 -ml-11 h-22 w-22">
                <svg viewBox="0 0 88 88" fill="none" stroke="#ff7a2e" strokeWidth="2.5">
                  <path d="M2 22V2h20M66 2h20v20M86 66v20H66M22 86H2V66" />
                </svg>
                <div className="mt-2 h-1 w-full bg-white/20">
                  <div className="h-full origin-left scale-x-(--hp) bg-hot" />
                </div>
              </div>
            </div>

            <div className="absolute inset-x-5 top-5 flex items-start justify-between gap-4 md:inset-x-10 md:top-8">
              <div className="pointer-events-none">
                <p className="text-3xl leading-none font-medium tracking-tight tabular-nums md:text-5xl">
                  {down.length}<span className="text-[#bcc3da]"> / {total}</span>
                </p>
                <p className="mt-2 text-[#dfe4f5]">{phase === "wave" ? (wave < 0 ? "Getting into the air" : waves[wave].name) : "The big one"}</p>
                <div role="img" aria-label={`Shields ${shield} of 5`} className="mt-3 flex gap-1">
                  {[1, 2, 3, 4, 5].map((n) => (
                    <span key={n} className={`h-1.5 w-6 rounded-full transition-colors ${n <= shield ? "bg-[#8fa6ff]" : "bg-white/20"}`} />
                  ))}
                </div>
              </div>
              <div className="flex gap-2 max-md:[&_button]:min-h-11 max-md:[&_button]:px-4">
                <button
                  type="button"
                  aria-pressed={loud}
                  className={`${dark} whitespace-nowrap max-md:px-4`}
                  onClick={() => {
                    setLoud(!loud);
                    if (!loud && !sound.current) import("./sound").then((m) => (sound.current = m.flightSound()));
                  }}
                >
                  Sound {loud ? "on" : "off"}
                </button>
                <button type="button" className={`${dark} max-md:px-4`} onClick={() => setPaused(true)}>
                  Pause
                </button>
              </div>
            </div>

            {card ? (
              <div key={card.id} className="rings-rise pointer-events-none absolute right-5 bottom-36 left-5 flex items-center gap-4 rounded-2xl bg-[#0c1126] p-3 md:top-36 md:right-10 md:bottom-auto md:left-auto md:block md:w-80 md:p-4">
                <Image src={card.img} alt="" width={800} height={530} unoptimized loading="eager" className="h-auto w-28 shrink-0 rounded-lg md:w-full" />
                <div className="md:mt-4">
                  <p className="text-xl leading-tight font-medium md:text-2xl">{card.title}</p>
                  <p className="mt-1 text-[#bcc3da]">{card.kind}</p>
                </div>
              </div>
            ) : null}
          </>
        ) : null}

        <div aria-live="polite" className="pointer-events-none absolute inset-x-5 bottom-8 flex justify-center md:bottom-10">
          {playing && phase !== "over" && line ? (
            <p key={line} className="rings-rise flex max-w-[44rem] items-center gap-4 rounded-2xl bg-[#0c1126]/90 px-5 py-4 text-lg leading-snug md:text-xl">
              <span aria-hidden="true" className="juno flex h-7 shrink-0 items-center gap-[3px]">
                {[0, 1, 2, 3, 4].map((i) => (
                  <i key={i} style={{ animationDelay: `${i * -0.17}s` }} className="block h-full w-[3px] rounded-full bg-[#8fa6ff]" />
                ))}
              </span>
              <span>
                <b className="sr-only">Juno: </b>
                {line}
              </span>
            </p>
          ) : null}
        </div>

        {paused ? (
          <div role="dialog" aria-modal="true" aria-label="Paused" className="absolute inset-0 grid place-content-center gap-3 bg-ground/80 text-center">
            <p className="mb-4 text-6xl font-medium tracking-tighter">Paused</p>
            <button ref={resume} type="button" className={white} onClick={() => (setPaused(false), stage.current!.focus())}>
              Keep flying
            </button>
            <button type="button" className={dark} onClick={quit}>
              Leave the game
            </button>
          </div>
        ) : null}

        {phase === "over" ? (
          <div className="rings-rise absolute inset-0 touch-auto overflow-y-auto overscroll-contain bg-ground/75 px-5 py-10 md:px-10 md:py-16">
            <div className="relative mx-auto max-w-6xl">
              <img src="/figure/ali.webp" alt="" className="pointer-events-none absolute -top-10 -right-6 h-[26rem] w-auto max-lg:hidden" />
              <h2 ref={done} tabIndex={-1} className="max-w-[12ch] text-[clamp(2.75rem,7vw,6rem)] leading-[0.95] font-medium tracking-[-0.045em] text-balance outline-none">
                Sky’s clear. <em className="font-serif font-normal">Bring me yours.</em>
              </h2>
              <p className="mt-5 text-lg text-[#dfe4f5]">
                {total} problems sorted in {clock(time)}
                {hits ? `, with ${hits} ${hits === 1 ? "hit" : "hits"} taken` : ", without a scratch"}.{best ? ` Your best is ${clock(best)}.` : ""}
              </p>
              <div className="mt-7 flex flex-wrap gap-3">
                {actions}
                <button type="button" className={soft} onClick={() => start(loud)}>
                  Fly again
                </button>
                <button type="button" className={soft} onClick={quit}>
                  Leave
                </button>
              </div>
              <ul className="mt-12 grid list-none grid-cols-2 gap-x-4 gap-y-8 p-0 md:grid-cols-4">
                {down.map((t) => (
                  <li key={t.id}>
                    <Link href={t.href} className="group/w block text-white no-underline">
                      <Image src={t.img} alt="" width={800} height={530} unoptimized className="block h-auto w-full rounded-lg" />
                      <span className="mt-2 block font-medium underline-offset-4 group-hover/w:underline">{t.title}</span>
                    </Link>
                  </li>
                ))}
              </ul>
            </div>
          </div>
        ) : null}
      </div>
    </div>
  );
}
