"use client";

import Image from "next/image";
import Link from "next/link";
import { useRef, useState, type KeyboardEvent } from "react";
import type { Problem } from "@/content/problems";
import styles from "./ProblemBoard.module.scss";

const STEP: Record<string, number> = { ArrowDown: 1, ArrowRight: 1, ArrowUp: -1, ArrowLeft: -1 };

/**
 * The whole site's idea in one box: pick a problem, see what I did and what
 * changed. Every answer is in the page from the start and they share one grid
 * cell, so nothing moves when the choice changes.
 */
export default function ProblemBoard({ items }: { items: Problem[] }) {
  const [active, setActive] = useState(0);
  const tabs = useRef<(HTMLButtonElement | null)[]>([]);

  const onKeyDown = (e: KeyboardEvent, i: number) => {
    const to = e.key === "Home" ? 0 : e.key === "End" ? items.length - 1 : e.key in STEP ? (i + STEP[e.key] + items.length) % items.length : null;
    if (to === null) return;
    e.preventDefault();
    setActive(to);
    tabs.current[to]?.focus();
  };

  return (
    <div className={styles.board} data-board>
      {/* Without scripts the tabs can't switch, so every answer shows. */}
      <noscript>
        <style dangerouslySetInnerHTML={{ __html: "[data-board]{display:block!important}[data-board] [role=tabpanel]{visibility:visible!important}" }} />
      </noscript>
      <div className={styles.tabs} role="tablist" aria-label="Problems I was given" aria-orientation="vertical">
        {items.map((p, i) => (
          <button
            key={p.id}
            ref={(el) => {
              tabs.current[i] = el;
            }}
            type="button"
            role="tab"
            id={`tab-${p.id}`}
            aria-controls={`answer-${p.id}`}
            aria-selected={i === active}
            tabIndex={i === active ? 0 : -1}
            className={styles.tab}
            onClick={() => setActive(i)}
            onKeyDown={(e) => onKeyDown(e, i)}
          >
            {p.problem}
          </button>
        ))}
      </div>

      {items.map((p, i) => (
        <div key={p.id} role="tabpanel" id={`answer-${p.id}`} aria-labelledby={`tab-${p.id}`} className={styles.answer} data-active={i === active || undefined}>
          <div>
            <h2 className={styles.did}>What I did</h2>
            <p className={styles.text}>{p.did}</p>
          </div>
          <p className={styles.result}>
            <strong>{p.value}</strong> <span>{p.label}</span>
          </p>
          {p.bars ? (
            <ul className={styles.bars}>
              {p.bars.map((b) => (
                <li key={b.label}>
                  {b.label}
                  <span className={styles.track} data-now={b.now || undefined} aria-hidden="true">
                    <i style={{ width: `${b.share}%` }} />
                  </span>
                </li>
              ))}
            </ul>
          ) : null}
          {p.cover ? (
            <span className={styles.cover}>
              <Image src={p.cover} alt={`${p.name}: the home page`} fill sizes="(max-width: 820px) 92vw, 50vw" />
            </span>
          ) : null}
          <p>
            <b>{p.name}</b> · <Link href={p.href}>Read the full story</Link>
          </p>
        </div>
      ))}
    </div>
  );
}
