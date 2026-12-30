"use client";

import { useState } from "react";
import Output from "./Output";
import styles from "./tools.module.scss";

type Crit = { id: number; given: string; when: string; then: string };
let next = 3;
const clean = (s: string) => s.trim().replace(/[.\s]+$/, "");
const article = (s: string) => (/^[aeiou]/i.test(s) ? "an" : "a");

export default function UserStoryGenerator() {
  const [who, setWho] = useState("returning buyer");
  const [goal, setGoal] = useState("save a search with its filters");
  const [why, setWhy] = useState("I can check new listings without setting the filters again");
  const [crits, setCrits] = useState<Crit[]>([
    { id: 1, given: "I am signed in", when: "I tap Save search", then: "it appears under Saved" },
    { id: 2, given: "I have a saved search", when: "new listings match it", then: "the search shows how many are new" },
  ]);
  const update = (id: number, patch: Partial<Crit>) => setCrits((s) => s.map((x) => (x.id === id ? { ...x, ...patch } : x)));

  const w = clean(who);
  const story = `As ${w ? `${article(w)} ${w}` : "a user"}, I want to ${clean(goal) || "…"}, so that ${clean(why) || "…"}.`;
  const lines = crits
    .filter((c) => c.given.trim() || c.when.trim() || c.then.trim())
    .map((c, i) => `${i + 1}. Given ${clean(c.given)}, when ${clean(c.when)}, then ${clean(c.then)}.`);
  const text = `${story}\n\nAcceptance criteria\n${lines.join("\n") || "1. Add a criterion."}\n`;

  return (
    <div className={styles.tool}>
      <form className={styles.form} onSubmit={(e) => e.preventDefault()}>
        <label className={styles.field}>
          <span className={styles.label}>As a…</span>
          <input className={styles.input} value={who} onChange={(e) => setWho(e.target.value)} />
        </label>
        <label className={styles.field}>
          <span className={styles.label}>I want to…</span>
          <input className={styles.input} value={goal} onChange={(e) => setGoal(e.target.value)} />
        </label>
        <label className={styles.field}>
          <span className={styles.label}>So that…</span>
          <input className={styles.input} value={why} onChange={(e) => setWhy(e.target.value)} />
        </label>
        {crits.map((c, i) => (
          <fieldset key={c.id} className={styles.row}>
            <legend className={styles.label}>Criterion {i + 1}</legend>
            <label className={styles.field}>
              <span className={styles.label}>Given</span>
              <input className={styles.input} value={c.given} onChange={(e) => update(c.id, { given: e.target.value })} />
            </label>
            <label className={styles.field}>
              <span className={styles.label}>When</span>
              <input className={styles.input} value={c.when} onChange={(e) => update(c.id, { when: e.target.value })} />
            </label>
            <label className={styles.field}>
              <span className={styles.label}>Then</span>
              <input className={styles.input} value={c.then} onChange={(e) => update(c.id, { then: e.target.value })} />
            </label>
            <div className={styles.buttons}>
              <button type="button" className={styles.button} onClick={() => setCrits((all) => all.filter((x) => x.id !== c.id))}>
                Remove
              </button>
            </div>
          </fieldset>
        ))}
        <div className={styles.buttons}>
          <button type="button" className={styles.button} onClick={() => setCrits((all) => [...all, { id: next++, given: "", when: "", then: "" }])}>
            Add a criterion
          </button>
        </div>
      </form>
      <Output label="User story" text={text} />
    </div>
  );
}
