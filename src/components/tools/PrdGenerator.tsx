"use client";

import { useState } from "react";
import Output from "./Output";
import styles from "./tools.module.scss";

const lines = (s: string) => s.split("\n").map((l) => l.replace(/^[\s\-*•]+/, "").trim()).filter(Boolean);
const list = (s: string, empty: string) => (lines(s).length ? lines(s).map((l) => `- ${l}`).join("\n") : `- ${empty}`);

const FIELDS = [
  { k: "name", l: "Feature or product", area: false },
  { k: "problem", l: "The problem, in the user’s terms", area: true },
  { k: "who", l: "Who has it", area: false },
  { k: "metric", l: "How you will know it worked", area: false },
  { k: "now", l: "Where that number is today", area: false },
  { k: "must", l: "Must have, one per line", area: true },
  { k: "edge", l: "What could go wrong, one per line", area: true },
  { k: "out", l: "Not doing this time, one per line", area: true },
  { k: "ask", l: "Still undecided, one per line", area: true },
] as const;
type Key = (typeof FIELDS)[number]["k"];

export default function PrdGenerator() {
  const [v, setV] = useState<Record<Key, string>>({
    name: "Saved searches",
    problem: "People who check the same filters every morning rebuild them from scratch each time.",
    who: "Daily users with three or more filters set",
    metric: "Share of daily users who open a saved search in a week",
    now: "Not measured yet",
    must: "Save the current filters with a name\nOpen a saved search in one tap\nRename and delete",
    edge: "A saved filter points to something that was deleted\nTwo searches have the same name",
    out: "Sharing a search with a teammate\nEmail alerts",
    ask: "How many searches can one person save?",
  });
  const text = `# ${v.name || "Untitled"}: product requirements

## Problem
${v.problem || "To be written."}

**Who has it:** ${v.who || "to be decided"}

## Success
- **Measure:** ${v.metric || "to be decided"}
- **Today:** ${v.now || "not measured yet"}

## Requirements
${lines(v.must).length ? lines(v.must).map((l, i) => `${i + 1}. ${l}`).join("\n") : "1. To be written"}

## Edge cases
${list(v.edge, "None listed yet")}

## Out of scope
${list(v.out, "Nothing ruled out yet")}

## Open questions
${list(v.ask, "None")}
`;
  return (
    <div className={styles.tool}>
      <form className={styles.form} onSubmit={(e) => e.preventDefault()}>
        {FIELDS.map((f) => (
          <label key={f.k} className={styles.field}>
            <span className={styles.label}>{f.l}</span>
            {f.area ? (
              <textarea className={styles.textarea} value={v[f.k]} onChange={(e) => setV({ ...v, [f.k]: e.target.value })} />
            ) : (
              <input className={styles.input} value={v[f.k]} onChange={(e) => setV({ ...v, [f.k]: e.target.value })} />
            )}
          </label>
        ))}
      </form>
      <Output label="Your PRD, in Markdown" text={text} />
    </div>
  );
}
