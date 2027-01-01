"use client";

import { useEffect, useState } from "react";
import Output from "./Output";
import styles from "./tools.module.scss";

const num = (s: string) => Math.max(0, Number(s.replace(/,/g, "")) || 0);
const CUR = { INR: "₹", USD: "$", EUR: "€", GBP: "£" } as const;

export default function MeetingCost() {
  const [cur, setCur] = useState<keyof typeof CUR>("USD");
  const [people, setPeople] = useState("8");
  const [pay, setPay] = useState("80000");
  const [minutes, setMinutes] = useState("60");
  const [perYear, setPerYear] = useState("50");
  const [started, setStarted] = useState<number | null>(null);
  const [now, setNow] = useState(0);
  useEffect(() => {
    if (!started) return;
    const id = setInterval(() => setNow(Date.now()), 200);
    return () => clearInterval(id);
  }, [started]);

  const perHour = (num(people) * num(pay)) / 2000;
  const money = (v: number, d = 0) => CUR[cur] + v.toLocaleString(cur === "INR" ? "en-IN" : "en-US", { minimumFractionDigits: d, maximumFractionDigits: d });
  const one = (perHour * num(minutes)) / 60;
  const live = started ? (perHour * Math.max(0, now - started)) / 3_600_000 : 0;
  const text = `One meeting: ${money(one)}\nA year of them: ${money(one * num(perYear))}\nTime: ${((num(people) * num(minutes) * num(perYear)) / 60).toLocaleString("en-US", { maximumFractionDigits: 0 })} working hours a year\n\n${people} people × ${minutes} minutes, ${perYear} times a year, at ${money(num(pay))} a year each.\n`;
  const field = (l: string, v: string, set: (s: string) => void) => (
    <label className={styles.field}>
      <span className={styles.label}>{l}</span>
      <input className={styles.input} inputMode="decimal" value={v} onChange={(e) => set(e.target.value)} />
    </label>
  );
  return (
    <div className={styles.tool}>
      <form className={styles.form} onSubmit={(e) => e.preventDefault()}>
        <div className={styles.rowGrid}>
          {field("People in the room", people, setPeople)}
          {field("Minutes", minutes, setMinutes)}
        </div>
        <div className={styles.rowGrid}>
          <label className={styles.field}>
            <span className={styles.label}>Currency</span>
            <select className={styles.select} value={cur} onChange={(e) => setCur(e.target.value as keyof typeof CUR)}>
              {Object.entries(CUR).map(([k, s]) => (
                <option key={k} value={k}>
                  {s} {k}
                </option>
              ))}
            </select>
          </label>
          {field("Average yearly pay", pay, setPay)}
        </div>
        {field("Times it happens in a year", perYear, setPerYear)}
        <p className={styles.hint}>A year is counted as 2,000 working hours. Pay only: office, software and benefits would add to it.</p>
        <div className={styles.buttons}>
          <button
            type="button"
            className={styles.button}
            onClick={() => {
              setNow(Date.now());
              setStarted(started ? null : Date.now());
            }}
          >
            {started ? "Stop the meter" : "Start a live meter"}
          </button>
        </div>
      </form>
      <Output label={started ? "Spent so far" : "One meeting costs"} text={text}>
        <p style={{ fontSize: "clamp(3rem, 9vw, 6rem)", fontWeight: 700, lineHeight: 1, letterSpacing: "-0.03em", fontVariantNumeric: "tabular-nums" }}>{started ? money(live, 2) : money(one)}</p>
      </Output>
    </div>
  );
}
