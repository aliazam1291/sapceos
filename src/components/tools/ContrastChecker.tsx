"use client";

import { useState } from "react";
import { contrast, nearest, parseHex, toHex } from "@/lib/contrast";
import Output from "./Output";
import styles from "./tools.module.scss";

export default function ContrastChecker() {
  const [text, setText] = useState("#8a8a8a");
  const [ground, setGround] = useState("#ffffff");
  const t = parseHex(text), g = parseHex(ground);
  // Floored, never rounded up: 4.499 is not a pass.
  const ratio = t && g ? Math.floor(contrast(t, g) * 100) / 100 : null;
  const fix = t && g && ratio! < 4.5 ? nearest(t, g) : null;
  const rows = [
    { l: "Body text (AA)", need: 4.5 },
    { l: "Large text, icons and borders (AA)", need: 3 },
    { l: "Body text (AAA)", need: 7 },
  ];
  const out = ratio
    ? `Text ${toHex(t!)} on ${toHex(g!)}: ${ratio.toFixed(2)}:1\n${rows.map((r) => `${r.l}: ${ratio >= r.need ? "pass" : "fail"}, needs ${r.need}:1`).join("\n")}\n${fix ? `\nClosest text colour that passes AA: ${fix}\n` : ""}`
    : "Enter two hex colours, such as #1a1a1a and #ffffff.\n";
  const field = (label: string, v: string, set: (s: string) => void) => (
    <div className={styles.field}>
      <label className={styles.label} htmlFor={label}>
        {label}
      </label>
      <div style={{ display: "flex", gap: "var(--space-3)" }}>
        <input type="color" aria-label={`Pick the ${label.toLowerCase()}`} value={toHex(parseHex(v) ?? [0, 0, 0])} onChange={(e) => set(e.target.value)} style={{ width: 56, minHeight: 44, padding: 2, flex: "none" }} className={styles.input} />
        <input id={label} className={styles.input} value={v} onChange={(e) => set(e.target.value)} spellCheck={false} aria-invalid={!parseHex(v)} />
      </div>
    </div>
  );
  return (
    <div className={styles.tool}>
      <form className={styles.form} onSubmit={(e) => e.preventDefault()}>
        {field("Text colour", text, setText)}
        {field("Background colour", ground, setGround)}
        <div className={styles.buttons}>
          <button
            type="button"
            className={styles.button}
            onClick={() => {
              setText(ground);
              setGround(text);
            }}
          >
            Swap them
          </button>
          {fix ? (
            <button type="button" className={`${styles.button} ${styles.primary}`} onClick={() => setText(fix)}>
              Use {fix}, which passes
            </button>
          ) : null}
        </div>
        {t && g ? (
          // The sample is the thing being judged, so it is a picture to assistive tech.
          <div role="img" aria-label={`Sample text, ${toHex(t)} on ${toHex(g)}`} style={{ padding: "var(--space-8)", color: toHex(t), background: toHex(g), border: "1px solid var(--line-strong)" }}>
            <svg viewBox="0 0 320 84" width="100%" aria-hidden="true">
              <text x="0" y="34" fontSize="34" fontWeight="700" fill="currentColor">Large heading</text>
              <text x="0" y="68" fontSize="15" fill="currentColor">Body text, the size most people read at.</text>
            </svg>
          </div>
        ) : null}
      </form>
      <Output label="Contrast ratio" text={out}>
        <p style={{ fontSize: "clamp(3rem, 9vw, 6rem)", fontWeight: 700, lineHeight: 1, letterSpacing: "-0.03em" }}>{ratio ? `${ratio.toFixed(2)}:1` : "–"}</p>
      </Output>
    </div>
  );
}
