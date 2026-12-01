"use client";

import { useState, type PointerEvent } from "react";
import styles from "./MetricHypotheses.module.scss";

/*
 * Success metrics, drawn as the hypothesis a test checks (2026-12-01). Ali: "I
 * don't see a success metrics graph". There is no data (the test has not
 * run, and nothing public would support a forecast), so the chart has NO
 * values on its axis: each metric is a SHAPE against the holdout (better
 * above, worse below) plus the line where the test stops. Pick a metric,
 * scrub the weeks, and the readout says what a reading there would mean.
 * Every caption says it is a hypothesis; PROFILE.md line 49 still stands.
 *
 * SVG for the lines only (non-scaling strokes, preserveAspectRatio none);
 * every label is HTML so it stays legible and reflows on a phone.
 */
type Metric = {
  id: string;
  name: string;
  role: string;
  shape: number[];
  stop: number;
  stopLabel: string;
  notes: [string, string, string];
};

const y = (v: number) => (1 - (v + 1) / 2) * 100;

export default function MetricHypotheses({ metrics, weeks }: { metrics: Metric[]; weeks: number }) {
  const [active, setActive] = useState(0);
  const [week, setWeek] = useState(weeks);
  const m = metrics[active];
  const x = (w: number) => (w / weeks) * 100;
  const path = m.shape.map((v, w) => `${w === 0 ? "M" : "L"}${x(w)},${y(v)}`).join(" ");
  const area = `${path} L${x(weeks)},${y(0)} L0,${y(0)} Z`;
  const v = m.shape[Math.min(week, m.shape.length - 1)];
  const phase = week <= 2 ? 0 : week <= 5 ? 1 : 2;
  const reading =
    week === 0
      ? "Launch: both arms start level."
      : `${v > 0.02 ? "Better than" : v < -0.02 ? "Worse than" : "Level with"} the holdout, ${v >= m.stop ? "inside" : "past"} the stop line.`;

  const scrub = (e: PointerEvent<HTMLDivElement>) => {
    const r = e.currentTarget.getBoundingClientRect();
    setWeek(Math.round(Math.max(0, Math.min(1, (e.clientX - r.left) / r.width)) * weeks));
  };

  return (
    <div className={styles.hyp}>
      <div className={styles.tabs} role="group" aria-label="Metric">
        {metrics.map((mm, i) => (
          <button
            key={mm.id}
            type="button"
            aria-pressed={i === active}
            className={styles.tab}
            onClick={() => setActive(i)}
          >
            <span className={styles.tabRole}>{mm.role}</span>
            <span className={styles.tabName}>{mm.name}</span>
          </button>
        ))}
      </div>

      <div className={styles.plotWrap}>
        <span className={styles.axisTop}>Better than holdout</span>
        <div className={styles.plot} onPointerMove={scrub} onPointerDown={scrub}>
          <svg key={m.id} viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden="true" className={`${styles.svg} ${styles.svgDraw}`}>
            <line x1="0" x2="100" y1={y(0)} y2={y(0)} className={styles.holdout} vectorEffect="non-scaling-stroke" />
            <line x1="0" x2="100" y1={y(m.stop)} y2={y(m.stop)} className={styles.stop} vectorEffect="non-scaling-stroke" />
            <path d={area} className={styles.area} />
            <path d={path} className={styles.line} vectorEffect="non-scaling-stroke" />
          </svg>
          <span className={styles.lineLabel} style={{ top: `${y(0)}%` }}>Holdout</span>
          <span className={styles.lineLabel} data-stop style={{ top: `${y(m.stop)}%` }}>
            {m.stopLabel}
          </span>
          <span className={styles.cursor} style={{ left: `${x(week)}%` }} aria-hidden="true" />
          <span className={styles.dot} style={{ left: `${x(week)}%`, top: `${y(v)}%` }} aria-hidden="true" />
        </div>
        <span className={styles.axisBottom}>Worse than holdout</span>
        <div className={styles.weeks} aria-hidden="true">
          {Array.from({ length: weeks + 1 }, (_, w) => (
            <span key={w} data-on={w === week ? "" : undefined} style={{ left: `${x(w)}%` }}>
              {w === 0 ? "Launch" : `W${w}`}
            </span>
          ))}
        </div>
      </div>

      <label className={styles.scrubber}>
        <span>Week {week}</span>
        <input type="range" min={0} max={weeks} step={1} value={week} onChange={(e) => setWeek(Number(e.target.value))} />
      </label>

      <p className={styles.readout} aria-live="polite">
        <span className={styles.readoutHead}>
          {m.name} · week {week}
        </span>
        <span>{reading}</span>
        <span className={styles.readoutNote}>{m.notes[phase]}</span>
      </p>
    </div>
  );
}
