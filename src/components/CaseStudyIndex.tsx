import Link from "next/link";
import type { Mission } from "@/content/types";
import type { Venture } from "@/content/venture";
import type { Piece } from "@/content/writing";
import { headlineOf, proofLabel } from "@/lib/success";
import styles from "./CaseStudyIndex.module.scss";

/*
 * The product case studies, at the top of /field-notes (2026-11-19).
 *
 * Ali: "case studies not seen on my website". The nav says "Case Studies"
 * and the page it opened held only teardowns of other companies' products —
 * his own products sat under Projects. This is the index of the ones that
 * are his: products he owns first, then client builds. A text index (hairline
 * rows), because these are reports, not covers: the company products show no
 * UI in public (see PROFILE.md and the Behance rule).
 *
 * 2026-12-16: takes rows, not missions. DumbMoney and the case studies
 * published under /writing were missing from the one page a recruiter opens
 * for case studies, because only a mission could be listed here.
 */
export type CaseRow = {
  href: string;
  title: string;
  kind: string;
  meta: string;
  premise: string;
  lead?: { value: string; label: string } | null;
  /** Shown when there is no measured lead. */
  note?: string;
};

export const missionRow = (m: Mission): CaseRow => ({
  href: `/missions/${m.slug}`,
  title: m.title,
  kind: m.group === "owned" ? "Product I own" : "Client build",
  meta: ["MapMyIndia", m.org.replace(/^MapMyIndia \[Gtropy\]\s*·?\s*/, "")].filter(Boolean).join(" · "),
  premise: m.premise,
  lead: headlineOf(m),
  note: proofLabel(m),
});

export const ventureRow = (v: Venture): CaseRow => ({
  href: `/${v.slug}`,
  title: v.title,
  kind: v.role,
  meta: v.market,
  premise: v.premise,
  // No outcome is on file, so none is shown (PROFILE.md "Venture").
  note: "Metrics named",
});

export const pieceRow = (p: Piece): CaseRow => ({
  href: p.href,
  title: p.title,
  kind: "AI case study",
  meta: new Date(`${p.date}T00:00:00Z`).toLocaleDateString("en-GB", { month: "short", year: "numeric", timeZone: "UTC" }),
  premise: p.line,
  note: "Independent analysis",
});

export default function CaseStudyIndex({ rows }: { rows: CaseRow[] }) {
  return (
    <ol className={styles.list}>
      {rows.map((r, i) => {
        const { lead } = r;
        return (
          <li key={r.href} className={`${styles.row} flies`} style={{ ["--lag" as string]: `${(i % 3) * 5}%` }}>
            <span className={styles.index} aria-hidden="true">
              {String(i + 1).padStart(2, "0")}
            </span>
            <div className={styles.body}>
              <p className={styles.meta}>
                <span className={styles.kind}>{r.kind}</span>
                <span>{r.meta}</span>
              </p>
              <h3 className={styles.title}>
                <Link href={r.href}>{r.title}</Link>
              </h3>
              <p className={styles.premise}>{r.premise}</p>
            </div>
            <div className={styles.proof}>
              {lead ? (
                <>
                  <strong>{lead.value}</strong>
                  <span>{lead.label}</span>
                </>
              ) : (
                <span className={styles.pending}>{r.note}</span>
              )}
              <Link href={r.href} className={styles.read}>
                Read the case study <span aria-hidden="true">→</span>
              </Link>
            </div>
          </li>
        );
      })}
    </ol>
  );
}
