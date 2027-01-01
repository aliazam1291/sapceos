"use client";

import { useState } from "react";
import MatrixBoard, { sampleIdeas, sortIdeas, verdict, type Idea } from "./MatrixBoard";
import Output from "./Output";
import styles from "./tools.module.scss";

let next = 100;

export default function ImpactEffortMatrix() {
  const [ideas, setIdeas] = useState<Idea[]>(sampleIdeas);
  const [text, setText] = useState("");
  const add = () => {
    const names = text.split("\n").map((l) => l.replace(/^[\s\-*•\d.)]+/, "").trim()).filter(Boolean).slice(0, 20);
    if (!names.length) return;
    setIdeas((s) => [...s, ...names.map((name, n) => ({ id: next++, name, effort: 50 + ((n * 17) % 40) - 20, impact: 50 + ((n * 23) % 40) - 20 }))]);
    setText("");
  };
  const out = sortIdeas(ideas).map((i, n) => `${n + 1}. ${i.name || "Untitled"} (${verdict(i)}: impact ${i.impact}, effort ${i.effort})`).join("\n") + "\n";
  return (
    <div style={{ display: "grid", gap: "var(--space-10)" }}>
      <MatrixBoard ideas={ideas} onChange={setIdeas} />
      <div className={styles.tool}>
        <form
          className={styles.form}
          onSubmit={(e) => {
            e.preventDefault();
            add();
          }}
        >
          <label className={styles.field}>
            <span className={styles.label}>Paste your messy list, one idea per line</span>
            <textarea className={styles.textarea} value={text} onChange={(e) => setText(e.target.value)} placeholder={"Dark mode\nFaster search\nReferral scheme"} />
          </label>
          <div className={styles.buttons}>
            <button type="submit" className={`${styles.button} ${styles.primary}`}>
              Add to the board
            </button>
            <button type="button" className={styles.button} onClick={() => setIdeas([])}>
              Clear the board
            </button>
          </div>
          <p className={styles.hint}>Drag each idea to where it belongs. With a keyboard, focus one and use the arrow keys.</p>
        </form>
        <Output label="Your list, in order" text={ideas.length ? out : "Add an idea to start.\n"} />
      </div>
    </div>
  );
}
