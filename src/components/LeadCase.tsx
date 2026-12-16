import Link from "next/link";
import { alsoOwned, leadCase } from "@/content/lead-case";
import styles from "./LeadCase.module.scss";

/**
 * The product story, in plain words, before anything flies (2026-12-14).
 * Ali asked for a 9/10 PM portfolio: a recruiter should meet the product he
 * owns end to end, in problem, what he did, result form, on the first
 * scroll, and the rest of his product work as a short list. The flight
 * below is still the deep dive.
 */
export default function LeadCase() {
  return (
    <section id="product-work" className={styles.lead} aria-labelledby="lead-title">
      <header className={styles.head}>
        <p className={styles.label}>Product work · lead case</p>
        <h2 id="lead-title" className={styles.title}>
          {leadCase.name}: {leadCase.line.charAt(0).toLowerCase() + leadCase.line.slice(1)}
        </h2>
      </header>

      <div className={styles.story}>
        <div className={styles.step}>
          <p className={styles.stepLabel}>Problem</p>
          <p className={styles.body}>{leadCase.problem}</p>
        </div>
        <div className={styles.step}>
          <p className={styles.stepLabel}>What I did</p>
          <p className={styles.body}>{leadCase.did}</p>
        </div>
        <div className={styles.step}>
          <p className={styles.stepLabel}>Result</p>
          <dl className={styles.results}>
            {leadCase.results.map((r) => (
              <div key={r.label} className={styles.result}>
                <dt className={styles.resultLabel}>{r.label}</dt>
                <dd className={styles.value}>{r.value}</dd>
              </div>
            ))}
          </dl>
        </div>
      </div>
      <p className={styles.more}>
        <Link href={`/missions/${leadCase.slug}`}>
          Read the full case <span aria-hidden="true">→</span>
        </Link>
        <Link href="/field-notes">
          All case studies <span aria-hidden="true">→</span>
        </Link>
        <a href="/Ali_Azam_Kazmi_.pdf" target="_blank" rel="noreferrer noopener">
          Résumé (PDF) <span aria-hidden="true">↗</span>
        </a>
      </p>

      <h3 className={styles.subTitle}>Also owned and shipped</h3>
      <ul className={styles.list}>
        {alsoOwned.map((p) => (
          <li key={p.name} className={styles.item}>
            <p className={styles.name}>
              {p.href ? <Link href={p.href}>{p.name}</Link> : p.name}
            </p>
            <p className={styles.line}>{p.line}</p>
          </li>
        ))}
      </ul>
    </section>
  );
}
