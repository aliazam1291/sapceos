import Link from "next/link";
import { results } from "@/content/results";
import styles from "./ResultsRow.module.scss";

/*
 * The measured results as a plain row (2026-12-16). It replaces the black
 * hole, whose numbers orbited a 3D scene a visitor had to wait for and
 * drag to read. Four figures, each with what it measures and where.
 */
// None of these repeats a number from the case-study cards above, so the
// row adds proof instead of saying the same thing twice: speed, data
// accuracy, UX research and brand work.
const PICK: { value: string; source: string }[] = [
  { value: "~40%", source: "Caching · RxJS · API optimisation" },
  { value: "+30%", source: "Datamatics R&D" },
  { value: "+15%", source: "Datamatics usability testing" },
  { value: "600K+", source: "Lean Multiverse · Smaak.ux" },
];

export default function ResultsRow() {
  const shown = PICK.map((p) => results.find((r) => r.value === p.value && r.source === p.source)).filter(
    (r): r is NonNullable<typeof r> => Boolean(r),
  );

  return (
    <section id="results" data-section="Results" className={styles.wrap} aria-labelledby="results-title">
      <header className={styles.head}>
        <div>
          <p className={styles.label}>Results</p>
          <h2 id="results-title" className={styles.title}>
            More results, beyond the case studies
          </h2>
        </div>
        <Link href="/about#impact" className={styles.all}>
          All results <span aria-hidden="true">→</span>
        </Link>
      </header>
      <dl className={styles.row}>
        {shown.map((r) => (
          <div key={`${r.source}-${r.value}`} className={styles.cell}>
            <dt className={styles.what}>
              {r.label}
              <span className={styles.source}>{r.source}</span>
            </dt>
            <dd className={styles.value}>{r.value}</dd>
          </div>
        ))}
      </dl>
    </section>
  );
}
