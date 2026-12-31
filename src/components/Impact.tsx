import Link from "next/link";
import { missions } from "@/content/missions";
import { ownershipColumns, results } from "@/content/results";
import styles from "./Impact.module.scss";

/** Every measured result, then what I was responsible for on each project. */
export default function Impact() {
  const owned = missions
    .map((m) => ({ slug: m.slug, title: m.title, parts: ownershipColumns.filter((c) => c.test.test(m.role)).map((c) => c.label) }))
    .sort((a, b) => b.parts.length - a.parts.length);

  return (
    <div className={styles.impact}>
      <div>
        <h3 className={styles.title}>Measured results</h3>
        <ul className={styles.list}>
          {results.map((r) => (
            <li key={`${r.label}-${r.source}`} className={styles.result}>
              <b>{r.value}</b>
              <span>{r.label}</span>
              <span className={styles.source}>{r.source}</span>
            </li>
          ))}
        </ul>
        <p className={styles.foot}>Projects still being built have no results yet, so none are shown.</p>
      </div>
      <div>
        <h3 className={styles.title}>What I was responsible for</h3>
        <ul className={styles.list}>
          {owned.map((m) => (
            <li key={m.slug} className={styles.project}>
              <Link href={`/missions/${m.slug}`}>{m.title}</Link>
              <span>{m.parts.join(", ")}</span>
            </li>
          ))}
        </ul>
      </div>
    </div>
  );
}
