"use client";

import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { answers, ask, label, starters, type Answer } from "@/content/juno-brain";
import { dossierFacts } from "@/content/juno-facts";
import styles from "./Juno.module.scss";

type Turn = { q?: string; a: Answer };
const by = (id: string) => answers.find((a) => a.id === id)!;
const lost = (q: string): Answer => ({
  id: "lost",
  asks: "",
  say: "I don’t know that one, and I’d rather not guess. Ali will. I can put your question in an email.",
  go: { label: "Send it to Ali", href: `mailto:${dossierFacts.email}?subject=${encodeURIComponent("A question from your site")}&body=${encodeURIComponent(q)}` },
  then: ["best", "looking", "projects"],
});

function greeting(): Answer {
  const h = new Date().getHours();
  const time = h < 5 ? "You’re up late" : h < 12 ? "Good morning" : h < 18 ? "Good afternoon" : "Good evening";
  return { id: "start", asks: "", say: `${time}. I’m Juno, Ali’s co-pilot. Ask me anything about Ali’s work.`, then: starters };
}

export default function JunoPanel({ open, onClose }: { open: boolean; onClose: () => void }) {
  const [turns, setTurns] = useState<Turn[]>(() => [{ a: greeting() }]);
  const [loud, setLoud] = useState(false), [talking, setTalking] = useState(false);
  const input = useRef<HTMLInputElement>(null), log = useRef<HTMLDivElement>(null);
  const last = turns[turns.length - 1].a;

  const put = (q: string, a: Answer) => setTurns((t) => [...t, { q, a }]);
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
  useEffect(() => void log.current?.scrollTo({ top: log.current.scrollHeight, behavior: "smooth" }), [turns]);

  // Aloud only when asked, in the browser's own voice.
  useEffect(() => {
    if (!loud || !open || !("speechSynthesis" in window)) return;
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

  const go = (g: NonNullable<Answer["go"]>) =>
    g.href.startsWith("/") && !g.href.endsWith(".pdf") ? (
      <Link href={g.href} onClick={onClose} className={styles.go}>
        {g.label} <span aria-hidden="true">→</span>
      </Link>
    ) : (
      <a href={g.href} {...(g.href.startsWith("mailto:") ? {} : { target: "_blank", rel: "noreferrer" })} className={styles.go}>
        {g.label} <span aria-hidden="true">→</span>
      </a>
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
          <div key={i}>
            {t.q ? <p className={styles.you}>{t.q}</p> : null}
            <p className={styles.say}>{t.a.say}</p>
            {t.a.go ? go(t.a.go) : null}
          </div>
        ))}
        <ul aria-label="You could ask">
          {last.then?.map((id) => (
            <li key={id}>
              <button type="button" onClick={() => put(label[id], by(id))}>
                {label[id]}
              </button>
            </li>
          ))}
        </ul>
      </div>
      <form
        onSubmit={(e) => {
          e.preventDefault();
          const q = input.current!.value.trim();
          if (!q) return;
          put(q, ask(q) ?? lost(q));
          input.current!.value = "";
        }}
      >
        <input ref={input} aria-label="Ask Juno a question" placeholder="Ask about Ali’s work" autoComplete="off" maxLength={200} />
        <button type="submit">Ask</button>
      </form>
    </div>
  );
}
