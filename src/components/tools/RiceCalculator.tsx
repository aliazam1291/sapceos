"use client";

import { useState } from "react";
import Output from "./Output";
import styles from "./tools.module.scss";

type Item = { id: number; name: string; reach: string; impact: string; confidence: string; effort: string };

let next = 4;
const num = (s: string) => {
  const v = Number(String(s).replace(/,/g, ""));
  return Number.isFinite(v) ? v : NaN;
};
const fmt = (v: number) => v.toLocaleString("en-US", { maximumFractionDigits: 0 });

const IMPACT = [
  { v: "3", l: "3 · massive" },
  { v: "2", l: "2 · high" },
  { v: "1", l: "1 · medium" },
  { v: "0.5", l: "0.5 · low" },
  { v: "0.25", l: "0.25 · minimal" },
];

export default function RiceCalculator() {
  const [items, setItems] = useState<Item[]>([
    { id: 1, name: "Saved searches", reach: "2000", impact: "2", confidence: "80", effort: "3" },
    { id: 2, name: "Dark mode", reach: "5000", impact: "0.5", confidence: "100", effort: "1" },
    { id: 3, name: "Bulk export", reach: "400", impact: "3", confidence: "50", effort: "2" },
  ]);
  const update = (id: number, patch: Partial<Item>) => setItems((s) => s.map((x) => (x.id === id ? { ...x, ...patch } : x)));

  const scored = items
    .map((it) => {
      const r = num(it.reach), i = num(it.impact), c = num(it.confidence) / 100, e = num(it.effort);
      const score = e > 0 ? (r * i * c) / e : NaN;
      return { ...it, score };
    })
    .sort((a, b) => (Number.isNaN(b.score) ? -1 : Number.isNaN(a.score) ? 1 : b.score - a.score));

  const width = Math.max(...scored.map((s) => (s.name || "Untitled").length), 8);
  const text =
    scored
      .map((s, i) => `${i + 1}. ${(s.name || "Untitled").padEnd(width)}  ${Number.isNaN(s.score) ? "check inputs" : fmt(s.score).padStart(8)}   (R ${s.reach} × I ${s.impact} × C ${s.confidence}% ÷ E ${s.effort})`)
      .join("\n") + "\n";

  return (
    <div className={styles.tool}>
      <form className={styles.form} onSubmit={(e) => e.preventDefault()}>
        {items.map((it) => (
          <fieldset key={it.id} className={styles.row}>
            <legend className={styles.srOnly}>{it.name || "Untitled item"}</legend>
            <label className={styles.field}>
              <span className={styles.label}>Feature</span>
              <input className={styles.input} value={it.name} onChange={(e) => update(it.id, { name: e.target.value })} />
            </label>
            <div className={styles.rowPairs}>
              <label className={styles.field}>
                <span className={styles.label}>Reach</span>
                <input className={styles.input} inputMode="decimal" value={it.reach} onChange={(e) => update(it.id, { reach: e.target.value })} />
              </label>
              <label className={styles.field}>
                <span className={styles.label}>Impact</span>
                <select className={styles.select} value={it.impact} onChange={(e) => update(it.id, { impact: e.target.value })}>
                  {IMPACT.map((o) => (
                    <option key={o.v} value={o.v}>
                      {o.l}
                    </option>
                  ))}
                </select>
              </label>
              <label className={styles.field}>
                <span className={styles.label}>Confidence %</span>
                <input className={styles.input} inputMode="decimal" value={it.confidence} onChange={(e) => update(it.id, { confidence: e.target.value })} />
              </label>
              <label className={styles.field}>
                <span className={styles.label}>Effort</span>
                <input className={styles.input} inputMode="decimal" value={it.effort} onChange={(e) => update(it.id, { effort: e.target.value })} />
              </label>
            </div>
            <div className={styles.buttons}>
              <button type="button" className={styles.button} onClick={() => setItems((all) => all.filter((x) => x.id !== it.id))}>
                Remove
              </button>
            </div>
          </fieldset>
        ))}
        <p className={styles.hint}>Reach: people or events per quarter. Effort: person-months. Use the same units for every row.</p>
        <div className={styles.buttons}>
          <button type="button" className={styles.button} onClick={() => setItems((all) => [...all, { id: next++, name: "", reach: "", impact: "1", confidence: "80", effort: "1" }])}>
            Add a feature
          </button>
        </div>
      </form>
      <Output label="Ranked by RICE score" text={text}>
        <table className={styles.table}>
          <thead>
            <tr>
              <th scope="col">Feature</th>
              <th scope="col">RICE</th>
            </tr>
          </thead>
          <tbody>
            {scored.map((s) => (
              <tr key={s.id}>
                <td>{s.name || "Untitled"}</td>
                <td>{Number.isNaN(s.score) ? "–" : fmt(s.score)}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </Output>
    </div>
  );
}
