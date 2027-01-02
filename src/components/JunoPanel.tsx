"use client";

import Image from "next/image";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { answer, askAll, firstWords, label, type Answer, type Card } from "@/content/juno-brain";
import type { Knowledge } from "@/content/juno-things";
import styles from "./Juno.module.scss";

type Turn = { q?: string; says: Answer[] };
/** For someone hiring: the role, the proof, the résumé, the call. */
const FOUR = ["recruiter", "proof", "resume", "call"];

function greeting() {
  const h = new Date().getHours();
  return h < 5 ? "You’re up late" : h < 12 ? "Good morning" : h < 18 ? "Good afternoon" : "Good evening";
}
/** Its picture is already the way in. */
const one = (a: Answer) => a.cards?.length === 1 && a.cards[0].href === a.go?.href;
const inside = (href: string) => href.startsWith("/") && !href.endsWith(".pdf");

export default function JunoPanel({ open, onClose }: { open: boolean; onClose: () => void }) {
  const path = usePathname(), router = useRouter();
  const [turns, setTurns] = useState<Turn[]>([]);
  const [know, setKnow] = useState<Knowledge>();
  const [loud, setLoud] = useState(false), [talking, setTalking] = useState(false);
  const input = useRef<HTMLInputElement>(null), log = useRef<HTMLDivElement>(null), end = useRef<HTMLDivElement>(null);
  /** The page she last spoke about. */
  const page = useRef<string>(undefined);
  const said = turns.flatMap((t) => t.says), last = said.at(-1);
  const told = said.map((a) => a.id), about = said.findLast((a) => a.about)?.about;
  const hiring = told.includes("recruiter");

  useEffect(() => {
    const none: Knowledge = { things: [], skills: [] };
    fetch("/juno.json").then((r) => (r.ok ? r.json() : none)).then(setKnow, () => setKnow(none));
  }, []);

  // She opens with the page you are on, and again when you have moved.
  useEffect(() => {
    if (!open || !know || page.current === path) return;
    const first = page.current === undefined, here = firstWords(path, know);
    page.current = path;
    setTurns((t) => [...t, { says: [{ id: `here:${path}`, asks: "", say: first ? `${greeting()}. I’m Juno, Ali’s co-pilot. ${path === "/" ? "Ask me anything about Ali’s work." : here.say}` : here.say, then: here.then, about: here.about }] }]);
  }, [open, know, path]);

  const put = (q: string, says: Answer[]) => {
    setTurns((t) => [...t, { q, says }]);
    const to = says.at(-1)?.nav;
    if (!to) return;
    page.current = to;
    router.push(to);
    // On a phone she would be standing in front of it.
    if (matchMedia("(max-width: 767px)").matches) setTimeout(onClose, 900);
  };
  const say = (q: string) => put(q, askAll(q, { path, last, about, told }, know));
  const pick = (x: string) => (label[x] ? put(label[x], [answer(x, know)]) : say(x));

  useEffect(() => {
    if (!open) return;
    const back = document.activeElement as HTMLElement | null;
    // On a phone the keyboard would cover her first words.
    if (!matchMedia("(pointer: coarse)").matches) input.current?.focus();
    const key = (e: KeyboardEvent) => e.key === "Escape" && onClose();
    addEventListener("keydown", key);
    return () => {
      removeEventListener("keydown", key);
      if (back?.isConnected) back.focus();
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [open]);
  // The newest question goes to the top, so a long answer is read from its start.
  useEffect(() => {
    const l = log.current, e = end.current;
    if (l && e) l.scrollTo({ top: e.offsetTop - l.offsetTop - 12, behavior: matchMedia("(prefers-reduced-motion: reduce)").matches ? "instant" : "smooth" });
  }, [turns]);

  // Aloud only when asked, in the browser's own voice.
  useEffect(() => {
    if (!loud || !open || !last || !("speechSynthesis" in window)) return;
    const v = new SpeechSynthesisUtterance(last.say), all = speechSynthesis.getVoices().filter((x) => x.lang.startsWith("en"));
    v.voice = all.find((x) => /sonia|libby|hazel|google uk english female/i.test(x.name)) ?? all.find((x) => x.lang === "en-GB") ?? all[0] ?? null;
    v.onstart = () => setTalking(true);
    v.onend = () => setTalking(false);
    speechSynthesis.cancel();
    speechSynthesis.speak(v);
    return () => {
      speechSynthesis.cancel();
      setTalking(false);
    };
  }, [last, loud, open]);

  /** On a wide screen she stays beside the page she opened. */
  const follow = (href: string) => () => {
    page.current = href;
    if (matchMedia("(max-width: 767px)").matches) onClose();
  };
  const link = (href: string, className: string, children: React.ReactNode) =>
    inside(href) ? (
      <Link href={href} onClick={follow(href)} className={className}>
        {children}
      </Link>
    ) : (
      <a href={href} {...(href.startsWith("mailto:") ? {} : { target: "_blank", rel: "noreferrer" })} className={className}>
        {children}
      </a>
    );
  const cards = (list: Card[], go?: Answer["go"]) => (
    <ul className={styles.cards} data-one={list.length === 1 || undefined}>
      {list.map((c) => (
        <li key={c.href + c.title}>
          {link(
            c.href,
            styles.card,
            <>
              {c.img ? <Image src={c.img} alt="" width={240} height={160} sizes="(max-width: 767px) 90vw, 360px" /> : null}
              <span>
                <b>{c.title}</b>
                {go ? (
                  <small>
                    {go.label} <span aria-hidden="true">→</span>
                  </small>
                ) : c.line ? (
                  <small>{c.line}</small>
                ) : null}
              </span>
            </>,
          )}
        </li>
      ))}
    </ul>
  );

  return (
    <div role="dialog" aria-label="Juno, Ali’s co-pilot" hidden={!open} className={styles.panel} data-talking={talking || undefined}>
      <header>
        <span className={styles.core} aria-hidden="true" />
        <p>
          <b>Juno</b>
          <span>Here day and night</span>
        </p>
        <button type="button" aria-pressed={loud} onClick={() => setLoud((l) => !l)}>
          {loud ? "Voice on" : "Voice off"}
        </button>
        <button type="button" onClick={onClose}>
          Close
        </button>
      </header>
      <div ref={log} className={styles.log} role="log" aria-live="polite" tabIndex={0} aria-label="Conversation">
        {turns.map((t, i) => (
          <div key={i} ref={i === turns.length - 1 ? end : undefined}>
            {t.q ? <p className={styles.you}>{t.q}</p> : null}
            {t.says.map((a) => (
              <div key={a.id} className={styles.turn}>
                {hiring && FOUR.includes(a.id) ? <p className={styles.step}>{FOUR.indexOf(a.id) + 1} of 4</p> : null}
                <p className={styles.say}>{a.say}</p>
                {a.stats?.length ? (
                  <dl className={styles.stats}>
                    {a.stats.map((s) => (
                      <div key={s.label}>
                        <dt>{s.label}</dt>
                        <dd>{s.value}</dd>
                      </div>
                    ))}
                  </dl>
                ) : null}
                {a.cards?.length ? cards(a.cards, one(a) ? a.go : undefined) : null}
                {a.go && !one(a) ? link(a.go.href, styles.go, <>{a.go.label} <span aria-hidden="true">→</span></>) : null}
              </div>
            ))}
          </div>
        ))}
        {last?.then?.length ? (
          <ul aria-label="You could ask" className={styles.next} data-hiring={(hiring && FOUR.includes(last.then[0])) || undefined}>
            {last.then.map((x) => (
              <li key={x}>
                <button type="button" onClick={() => pick(x)}>
                  {label[x] ?? x}
                </button>
              </li>
            ))}
          </ul>
        ) : null}
      </div>
      <form
        onSubmit={(e) => {
          e.preventDefault();
          const q = input.current!.value.trim();
          if (!q || !know) return;
          say(q);
          input.current!.value = "";
        }}
      >
        <input ref={input} aria-label="Ask Juno a question" placeholder="Ask in your own words" autoComplete="off" maxLength={200} enterKeyHint="send" />
        <button type="submit">Ask</button>
      </form>
    </div>
  );
}
