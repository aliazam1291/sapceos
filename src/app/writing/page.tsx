import type { Metadata } from "next";
import Link from "next/link";
import { NextStep, PageHeader, Section, ui } from "@/components/ui";
import { listedWriting } from "@/content/writing";
import { links } from "@/content/profile";
import Image from "next/image";
import { breadcrumbJsonLd, jsonLd, personId, withOpenGraph } from "@/lib/seo";
import { aiKeywords, contentKeywords, identityKeywords, keywordsFor, roleKeywords } from "@/lib/keywords";
import { siteUrl } from "@/lib/site";
import styles from "./writing.module.scss";

/*
 * Writing (2026-09-20): everything Ali has published, one log. The pieces
 * were scattered across Medium and dumbmoney.in; a recruiter judging product
 * thinking wants them in one place, newest first, with the outlet and one
 * line each. Text-only content, so a panel of rows is the right instrument;
 * the header object is the wireframe truss — a transmitter.
 */
export const metadata: Metadata = withOpenGraph({
  title: { absolute: "AI for Product Managers: Guides & Essays · Ali Azam Kazmi" },
  description:
    "AI for product managers, by Ali Azam Kazmi: writing PRDs with AI, prototyping tools, product metrics, customer feedback, AI agents and case studies.",
  keywords: keywordsFor(aiKeywords, contentKeywords, identityKeywords, roleKeywords.slice(0, 8)),
  alternates: { canonical: "/writing" },
});

const medium = links.find((l) => l.label === "Medium")?.href ?? "https://medium.com/@aliazamkazmi1291";
const fmt = (iso: string) => new Date(iso + "T00:00:00Z").toLocaleDateString("en-GB", { day: "2-digit", month: "short", year: "numeric", timeZone: "UTC" });

export default function WritingPage() {
  const sorted = [...listedWriting].sort((a, b) => (a.date < b.date ? 1 : -1));
  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: jsonLd(
            {
              "@context": "https://schema.org",
              "@type": "CollectionPage",
              "@id": `${siteUrl}/writing`,
              url: `${siteUrl}/writing`,
              name: "Writing — Ali Azam Kazmi",
              author: { "@id": personId },
              hasPart: sorted.map((p) => ({ "@type": "Article", headline: p.title, url: p.href.startsWith("/") ? `${siteUrl}${p.href}` : p.href, datePublished: p.date, author: { "@id": personId }, publisher: { "@type": "Organization", name: p.outlet === "This site" ? "Ali Azam Kazmi" : p.outlet } })),
            },
            breadcrumbJsonLd([
              { name: "Home", path: "/" },
              { name: "Writing", path: "/writing" },
            ]),
          ),
        }}
      />
      <PageHeader sky="sunrise" scene="cases"
       
        title="Writing"
        lede="Guides, essays and case studies, mostly about using AI in product work. Newest first."
      />

      <Section id="log" data-section="Log">
        <ol className={styles.log} aria-label="Published writing, newest first">
          {sorted.map((p) => (
            <li key={p.href} className={styles.entry}>
              {p.cover ? (
                <span className={styles.thumb}>
                  <Image src={p.cover} alt="" width={1200} height={796} sizes="(max-width: 700px) 88vw, 300px" />
                </span>
              ) : null}
              <div className={styles.body}>
                <p className={styles.meta}>
                  <span className={styles.outlet}>
                    {p.outlet}
                  </span>
                  <span>{p.kind}</span>
                  <time dateTime={p.date}>{fmt(p.date)}</time>
                </p>
                <h2 className={styles.title}>
                  {p.outlet === "This site" ? (
                    <Link href={p.href} className={styles.link}>
                      {p.title}
                      {p.status === "draft" ? <span className={styles.draft}> · draft</span> : null}
                    </Link>
                  ) : (
                    <a href={p.href} target="_blank" rel="noreferrer noopener" className={styles.link}>
                      {p.title} <span aria-hidden="true">↗</span>
                    </a>
                  )}
                </h2>
                <p className={styles.line}>{p.line}</p>
                {p.related ? (
                  <p className={styles.related}>
                    <Link href={p.related.href}>{p.related.label} →</Link>
                  </p>
                ) : null}
              </div>
            </li>
          ))}
        </ol>
        <p className={styles.foot}>
          Everything on Medium is at{" "}
          <a href={medium} target="_blank" rel="noreferrer noopener">
            medium.com/@aliazamkazmi1291
          </a>
          ; the DumbMoney pieces live on its blog.
        </p>
      </Section>

      <NextStep href="/field-notes" title="Case studies" premise="The products I own, and close readings of ones I don’t work on." />
    </>
  );
}
