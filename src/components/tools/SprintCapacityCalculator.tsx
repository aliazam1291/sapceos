"use client";

import { useState } from "react";
import Output from "./Output";
import styles from "./tools.module.scss";

type Person = { id: number; name: string; off: string };
let next = 5;
const n = (s: string) => {
  const v = Number(s);
  return Number.isFinite(v) && v >= 0 ? v : 0;
};
const fmt = (v: number) => v.toLocaleString("en-US", { maximumFractionDigits: 0 });

export default function SprintCapacityCalculator() {
  const [days, setDays] = useState("10");
  const [hours, setHours] = useState("8");
  const [focus, setFocus] = useState("70");
  const [lastPoints, setLastPoints] = useState("34");
  const [lastHours, setLastHours] = useState("196");
  const [people, setPeople] = useState<Person[]>([
    { id: 1, name: "Person 1", off: "2" },
    { id: 2, name: "Person 2", off: "1" },
    { id: 3, name: "Person 3", off: "0" },
    { id: 4, name: "Person 4", off: "0" },
  ]);
  const update = (id: number, patch: Partial<Person>) => setPeople((s) => s.map((x) => (x.id === id ? { ...x, ...patch } : x)));

  const d = n(days);
  const perPerson = people.map((p) => ({ ...p, avail: Math.max(0, d - n(p.off)) }));
  const total = d * people.length;
  const avail = perPerson.reduce((a, p) => a + p.avail, 0);
  const focused = avail * n(hours) * (n(focus) / 100);
  const lp = n(lastPoints), lh = n(lastHours);
  const points = lp > 0 && lh > 0 ? (lp / lh) * focused : null;

  const text = `Available days   ${fmt(avail)} of ${fmt(total)}
Focused hours    ${fmt(focused)}
${points !== null ? `Points estimate  ${fmt(points)}\n` : ""}
${perPerson.map((p) => `${p.name || "Unnamed"}: ${fmt(p.avail)} days, ${fmt(p.avail * n(hours) * (n(focus) / 100))} focused hours`).join("\n")}
`;

  return (
    <div className={styles.tool}>
      <form className={styles.form} onSubmit={(e) => e.preventDefault()}>
        <div className={styles.rowGrid}>
          <label className={styles.field}>
            <span className={styles.label}>Working days</span>
            <input className={styles.input} inputMode="decimal" value={days} onChange={(e) => setDays(e.target.value)} />
          </label>
          <label className={styles.field}>
            <span className={styles.label}>Hours a day</span>
            <input className={styles.input} inputMode="decimal" value={hours} onChange={(e) => setHours(e.target.value)} />
          </label>
          <label className={styles.field}>
            <span className={styles.label}>Focus factor %</span>
            <input className={styles.input} inputMode="decimal" value={focus} onChange={(e) => setFocus(e.target.value)} />
          </label>
        </div>
        {people.map((p) => (
          <div key={p.id} className={styles.rowGrid}>
            <label className={styles.field}>
              <span className={styles.label}>Name</span>
              <input className={styles.input} value={p.name} onChange={(e) => update(p.id, { name: e.target.value })} />
            </label>
            <label className={styles.field}>
              <span className={styles.label}>Days off</span>
              <input className={styles.input} inputMode="decimal" value={p.off} onChange={(e) => update(p.id, { off: e.target.value })} />
            </label>
            <div className={styles.buttons} style={{ alignItems: "end" }}>
              <button type="button" className={styles.button} onClick={() => setPeople((all) => all.filter((x) => x.id !== p.id))}>
                Remove
              </button>
            </div>
          </div>
        ))}
        <div className={styles.buttons}>
          <button type="button" className={styles.button} onClick={() => setPeople((all) => [...all, { id: next++, name: `Person ${all.length + 1}`, off: "0" }])}>
            Add a person
          </button>
        </div>
        <div className={styles.rowGrid}>
          <label className={styles.field}>
            <span className={styles.label}>Last sprint: points done</span>
            <input className={styles.input} inputMode="decimal" value={lastPoints} onChange={(e) => setLastPoints(e.target.value)} />
          </label>
          <label className={styles.field}>
            <span className={styles.label}>Last sprint: focused hours</span>
            <input className={styles.input} inputMode="decimal" value={lastHours} onChange={(e) => setLastHours(e.target.value)} />
          </label>
        </div>
        <p className={styles.hint}>Leave last sprint empty to see hours only.</p>
      </form>
      <Output label="Sprint capacity" text={text}>
        <dl className={styles.stats}>
          <div className={styles.stat}>
            <dt>Available days</dt>
            <dd>
              {fmt(avail)} / {fmt(total)}
            </dd>
          </div>
          <div className={styles.stat}>
            <dt>Focused hours</dt>
            <dd>{fmt(focused)}</dd>
          </div>
          {points !== null ? (
            <div className={styles.stat}>
              <dt>Points</dt>
              <dd>{fmt(points)}</dd>
            </div>
          ) : null}
        </dl>
      </Output>
    </div>
  );
}
