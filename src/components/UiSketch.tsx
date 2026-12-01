import type { NoteFigure, SketchLine, SketchScreen } from "@/content/types";
import CheckoutSim from "./CheckoutSim";
import MetricHypotheses from "./MetricHypotheses";
import styles from "./UiSketch.module.scss";

/*
 * A case study's interface, drawn (2026-12-01). Ali: "a case study on some
 * UI and improvements". A teardown of a public product proposes screens, so
 * it shows them as wireframes: emerald instrument lines on black, never a
 * screenshot of the product (a screenshot is the product's record; this is
 * a model, and every caption says so).
 *
 * Two kinds, both server-rendered HTML so the text stays legible and
 * reflows on a phone (SVG text shrinks with its viewBox under the 11px
 * floor):
 * - compare: "today" and "redesign" side by side, each a stack of phone
 *   screens made of rows (line, total, meter, toggle, banner, button);
 * - journey: the steps of a flow as columns, one lane per version, so you
 *   can see WHERE a thing first appears. On a phone the steps stack and
 *   each cell carries its lane's name.
 * Amber marks a charge (amber is the field colour; Blueprint uses it for
 * "over"); emerald marks what is on the user's side. No red: red is never
 * text on this site.
 */
export default function UiSketch({ figure }: { figure: NoteFigure }) {
  return (
    <figure className={styles.sketch} data-kind={figure.kind}>
      <figcaption className={styles.head}>
        <span className={styles.kind}>{chipFor(figure)}</span>
        <span className={styles.title}>{figure.title}</span>
      </figcaption>
      {figure.kind === "simulator" ? (
        <CheckoutSim items={figure.items} fees={figure.fees} />
      ) : figure.kind === "hypotheses" ? (
        <MetricHypotheses metrics={figure.metrics} weeks={figure.weeks} />
      ) : figure.kind === "stats" ? (
        <ul className={styles.stats}>
          {figure.items.map((s) => (
            <li key={s.label} className={styles.stat} data-tone={s.tone}>
              <span className={styles.statValue}>{s.value}</span>
              <span className={styles.statLabel}>{s.label}</span>
              <span className={styles.statSource}>{s.source}</span>
            </li>
          ))}
        </ul>
      ) : figure.kind === "scorecard" ? (
        <table className={styles.scorecard}>
          <thead>
            <tr>
              <th scope="col">Role</th>
              <th scope="col">Metric</th>
              <th scope="col">How it is counted</th>
              <th scope="col">Should</th>
            </tr>
          </thead>
          <tbody>
            {figure.rows.map((r) => (
              <tr key={r.metric}>
                <td data-head="Role" className={styles.scRole}>{r.role}</td>
                <th scope="row" data-head="Metric" className={styles.scMetric}>{r.metric}</th>
                <td data-head="How it is counted">{r.how}</td>
                <td data-head="Should" className={styles.scTarget}>{r.target}</td>
              </tr>
            ))}
          </tbody>
        </table>
      ) : figure.kind === "compare" ? (
        <div className={styles.compare}>
          {[figure.before, figure.after].map((side, si) => (
            <section key={side.label} className={styles.side} data-side={si === 0 ? "before" : "after"} aria-label={side.label}>
              <p className={styles.sideLabel}>
                <span aria-hidden="true">{si === 0 ? "A" : "B"}</span> {side.label}
              </p>
              <div className={styles.screens}>
                {side.screens.map((s) => (
                  <Screen key={s.name} screen={s} />
                ))}
              </div>
            </section>
          ))}
        </div>
      ) : (
        <ol className={styles.journey} style={{ ["--steps" as string]: figure.steps.length }}>
          <li className={styles.legend} aria-hidden="true">
            <span className={styles.stepName}>&nbsp;</span>
            {figure.lanes.map((l) => (
              <span key={l.label} className={styles.laneName}>
                {l.label}
              </span>
            ))}
          </li>
          {figure.steps.map((step, si) => (
            <li key={step} className={styles.step}>
              <span className={styles.stepName}>
                <span aria-hidden="true">{String(si + 1).padStart(2, "0")}</span> {step}
              </span>
              {figure.lanes.map((l) => {
                const cell = l.cells[si];
                return (
                  <span key={l.label} className={styles.cell} data-tone={cell?.tone}>
                    <span className={styles.cellLane}>{l.label}</span>
                    <span className={styles.cellText}>{cell?.text ?? "—"}</span>
                  </span>
                );
              })}
            </li>
          ))}
        </ol>
      )}
      <p className={styles.caption}>{figure.caption}</p>
    </figure>
  );
}

function chipFor(figure: NoteFigure) {
  switch (figure.kind) {
    case "compare":
      return "Before · after";
    case "journey":
      return figure.chip ?? "Flow";
    case "stats":
      return "On the record";
    case "scorecard":
      return "Scorecard";
    case "simulator":
      return "Try it";
    case "hypotheses":
      return "Hypothesis";
  }
}

function Screen({ screen }: { screen: SketchScreen }) {
  return (
    <div className={styles.phone}>
      <p className={styles.screenName}>{screen.name}</p>
      <ul className={styles.lines}>
        {screen.lines.map((l, i) => (
          <Line key={i} line={l} />
        ))}
      </ul>
    </div>
  );
}

function Line({ line }: { line: SketchLine }) {
  const kind = line.kind ?? "line";
  return (
    <li className={styles.line} data-kind={kind} data-tone={line.tone}>
      {kind === "toggle" ? (
        <span className={styles.box} data-on={line.on ? "" : undefined} aria-hidden="true" />
      ) : null}
      <span className={styles.labelBox}>
        <span className={styles.label}>
          {kind === "toggle" ? <span className="visually-hidden">{line.on ? "Ticked: " : "Not ticked: "}</span> : null}
          {line.label}
          {line.tag ? <span className={styles.tag}>{line.tag}</span> : null}
        </span>
        {line.note ? <span className={styles.note}>{line.note}</span> : null}
        {kind === "meter" ? (
          <span className={styles.meter} aria-hidden="true">
            <span style={{ ["--fill" as string]: String(line.fill ?? 0) }} />
          </span>
        ) : null}
      </span>
      {line.value ? <span className={styles.value}>{line.value}</span> : null}
    </li>
  );
}
