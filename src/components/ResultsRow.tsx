import Link from "next/link";
import { results } from "@/content/results";
import styles from "./ResultsRow.module.scss";

/*
 * The measured results as a plain row (2026-12-16). It replaces the black
 * hole, whose numbers orbited a 3D scene a visitor had to wait for and
 * drag to read. Four figures, each with what it measures and where.
 */
const PICK: { value: string; source: string }[] = [
  { value: "4×", source: "Mappls Shop" },
  { value: "80%", source: "Mappls Shop" },
  { value: "200,000+", source: "Vahan Shakti" },
  { value: "10,000+", source: "Intouch" },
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
            Measured on products I shipped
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
