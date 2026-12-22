import Image from "next/image";
import Link from "next/link";
import { getMission } from "@/content/missions";
import styles from "./CaseStudies.module.scss";

/*
 * The case studies, straight after the intro (2026-12-16). Ali: "the ux is
 * too complicated and there is no proper flow". A recruiter gets three
 * projects side by side, each as the problem, his part and the measured
 * result, with the full write-up one click away. This replaces the lead
 * case, the "also owned" list and the galaxy flight on the home page; the
 * flight still lives on /galaxy and every project on /missions.
 *
 * Every line is read from content/missions.ts, so a number here can never
 * disagree with the case study it links to.
 */
const SLUGS = ["intouch", "mappls-shop-admin", "indane-yatra-mitra"];

export default function CaseStudies() {
  const cases = SLUGS.map((slug) => getMission(slug)).filter((m): m is NonNullable<typeof m> => Boolean(m));

  return (
    <section id="case-studies" data-section="Case studies" className={styles.wrap} aria-labelledby="cases-title">
      <header className={styles.head}>
        <p className={styles.label}>Case studies</p>
        <h2 id="cases-title" className={styles.title}>
          Products I owned, and what they changed
        </h2>
      </header>

      <ol className={styles.grid}>
        {cases.map((m) => {
          const problem = m.report.find((r) => r.label === "Problem")?.body ?? m.premise;
          const results = (m.results ?? m.signals).slice(0, 3);
          return (
            <li key={m.slug} className={styles.card}>
              {/* Every case study shows the product (2026-12-17, Ali: "why are
                  there no images for any of the projects?"). Decorative here:
                  the title beside it names the project. */}
              {m.cover ? (
                <div className={styles.cover}>
                  <Image src={m.cover} alt="" fill sizes="(max-width: 960px) 92vw, 30vw" className={styles.coverImg} />
                </div>
              ) : null}
              <h3 className={styles.name}>
                <Link href={`/missions/${m.slug}`} className={styles.cardLink}>
                  {m.title}
                </Link>
              </h3>
              <p className={styles.role}>{m.role}</p>

              <p className={styles.stepLabel}>Problem</p>
              <p className={styles.body}>{problem}</p>

              <p className={styles.stepLabel}>Result</p>
              <dl className={styles.results}>
                {results.map((r) => (
                  <div key={r.label} className={styles.result}>
                    <dt className={styles.resultLabel}>{r.label}</dt>
                    <dd className={styles.value}>{r.value}</dd>
                  </div>
                ))}
              </dl>

              <p className={styles.more} aria-hidden="true">
                Read the case study →
              </p>
            </li>
          );
        })}
      </ol>

      <p className={styles.all}>
        <Link href="/missions">
          All projects <span aria-hidden="true">→</span>
        </Link>
      </p>
    </section>
  );
}
