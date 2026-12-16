import Link from "next/link";
import { links, lookingFor, profile } from "@/content/profile";
import styles from "./AuthorBio.module.scss";

/*
 * Who wrote this (2026-10-02). Every essay and case study ends with the
 * author, in plain text a reader and a crawler can both attribute: the
 * Article JSON-LD already points at the Person node, and this is the visible
 * half of that claim. Every line is PROFILE.md.
 *
 * 2026-12-16: a search reader lands on an article, not the front door, so
 * this box is where most of them decide whether to look further. It said
 * "moving into product management" and offered no résumé and no call. It now
 * says what he does as a PM, the lead result, the role he wants, and gives
 * the same three doors as /hire.
 */
export default function AuthorBio() {
  const linkedin = links.find((l) => l.label === "LinkedIn")?.href;
  return (
    <aside className={styles.bio} aria-label="About the author">
      <p className={styles.label}>Written by</p>
      <p className={styles.name}>
        <Link href="/about" rel="author">
          {profile.name}
        </Link>
      </p>
      <p className={styles.line}>
        {profile.currentRole} who writes the PRD, designs the flow and builds the frontend. His lead product
        replaced a manual billing process: 4× the collections, 80% less manual work. Founder &amp; CPO of DumbMoney;
        runs the Smaak.ux design studio. Based in {profile.location}.
      </p>
      <p className={styles.line}>
        <strong>Open to {lookingFor}.</strong>
      </p>
      <p className={styles.links}>
        <a href="/Ali_Azam_Kazmi_.pdf" target="_blank" rel="noreferrer noopener">
          Résumé (PDF) <span aria-hidden="true">↗</span>
        </a>
        <a href={profile.calendly} target="_blank" rel="noreferrer noopener">
          Book a call <span aria-hidden="true">↗</span>
        </a>
        {linkedin ? (
          <a href={linkedin} target="_blank" rel="noreferrer noopener me">
            LinkedIn <span aria-hidden="true">↗</span>
          </a>
        ) : null}
        <Link href="/hire">The 30-second brief</Link>
      </p>
    </aside>
  );
}
