"use client";

import { LayoutGroup, motion } from "motion/react";
import { useRef, useState } from "react";
import styles from "./MatrixBoard.module.scss";

export type Idea = { id: number; name: string; effort: number; impact: number };

export const sampleIdeas: Idea[] = [
  { id: 1, name: "Fix the sign-up error", effort: 24, impact: 72 },
  { id: 2, name: "Rebuild the whole app", effort: 84, impact: 62 },
  { id: 3, name: "New logo", effort: 70, impact: 22 },
  { id: 4, name: "Weekly email", effort: 22, impact: 36 },
  { id: 5, name: "One-tap checkout", effort: 72, impact: 84 },
];

export const verdict = (i: Idea) => (i.impact >= 50 ? (i.effort < 50 ? "Do first" : "Plan it") : i.effort < 50 ? "Fill-in" : "Drop it");
const rank = { "Do first": 0, "Plan it": 1, "Fill-in": 2, "Drop it": 3 };
export const sortIdeas = (ideas: Idea[]) =>
  [...ideas].sort((a, b) => rank[verdict(a)] - rank[verdict(b)] || b.impact - b.effort - (a.impact - a.effort));

const clamp = (v: number) => Math.round(Math.min(97, Math.max(3, v)));

/** Ideas on a board: drag one and the list beside it puts itself in order. */
export default function MatrixBoard({ ideas, onChange }: { ideas: Idea[]; onChange: (next: Idea[]) => void }) {
  const board = useRef<HTMLDivElement>(null);
  const [held, setHeld] = useState<number | null>(null);
  const place = (id: number, effort: number, impact: number) => onChange(ideas.map((i) => (i.id === id ? { ...i, effort: clamp(effort), impact: clamp(impact) } : i)));
  const drag = (e: React.PointerEvent, id: number) => {
    if (held !== id) return;
    const r = board.current!.getBoundingClientRect();
    place(id, ((e.clientX - r.left) / r.width) * 100, 100 - ((e.clientY - r.top) / r.height) * 100);
  };
  const key = (e: React.KeyboardEvent, i: Idea) => {
    const step = { ArrowLeft: [-5, 0], ArrowRight: [5, 0], ArrowUp: [0, 5], ArrowDown: [0, -5] }[e.key];
    if (!step) return;
    e.preventDefault();
    place(i.id, i.effort + step[0], i.impact + step[1]);
  };
  const sorted = sortIdeas(ideas);

  return (
    <div className={styles.wrap}>
      <div className={styles.boardWrap}>
        <div ref={board} className={styles.board}>
          <span className={styles.corner} data-at="tl">Do first</span>
          <span className={styles.corner} data-at="tr">Plan it</span>
          <span className={styles.corner} data-at="bl">Fill-in</span>
          <span className={styles.corner} data-at="br">Drop it</span>
          {ideas.map((i) => (
            <button
              key={i.id}
              type="button"
              className={styles.chip}
              data-verdict={verdict(i)}
              data-held={held === i.id || undefined}
              style={{ left: `${i.effort}%`, top: `${100 - i.impact}%`, translate: `-${i.effort}% -50%` }}
              onPointerDown={(e) => {
                e.currentTarget.setPointerCapture(e.pointerId);
                setHeld(i.id);
              }}
              onPointerMove={(e) => drag(e, i.id)}
              onPointerUp={() => setHeld(null)}
              onPointerCancel={() => setHeld(null)}
              onKeyDown={(e) => key(e, i)}
            >
              {i.name || "Untitled"}
              <span className="visually-hidden">
                , impact {i.impact}, effort {i.effort}. Arrow keys move it.
              </span>
            </button>
          ))}
        </div>
        <p className={styles.axis}>
          <span>Less effort</span>
          <span>Up is more impact</span>
          <span>More effort</span>
        </p>
      </div>
      <LayoutGroup>
        <ol className={styles.list} aria-label="Your ideas in order">
          {sorted.map((i, n) => (
            <motion.li key={i.id} layout transition={{ type: "spring", stiffness: 420, damping: 34 }} className={styles.item} data-verdict={verdict(i)}>
              <span className={styles.n}>{n + 1}</span>
              <span className={styles.name}>{i.name || "Untitled"}</span>
              <span className={styles.verdict}>{verdict(i)}</span>
            </motion.li>
          ))}
        </ol>
      </LayoutGroup>
    </div>
  );
}
