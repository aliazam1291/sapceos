import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { NextStep, PageHeader, Section, SectionHead } from "@/components/ui";
import { skillsLibrary, toolGroupLabel, tools, type ToolGroup } from "@/content/tools";
import { breadcrumbJsonLd, jsonLd, withOpenGraph } from "@/lib/seo";
import { siteUrl } from "@/lib/site";
import styles from "./pages.module.scss";

/*
 * The free tools hub (2026-12-30). Ali: "Implement it for my portfolio
 * website too", about Uptrail Labs, whose search reach comes from many
 * small tool pages under one hub. One URL per job; every tool runs in the
 * browser with no sign-up.
 */

const description =
  "Free tools: an impact effort matrix, PRD generator, colour contrast checker, meeting cost and RICE calculators, and Claude Code generators. No sign-up.";

export const metadata: Metadata = withOpenGraph({
  title: { absolute: "Free Product Management, Design and Claude Code Tools" },
  description,
  alternates: { canonical: "/tools" },
});

const GROUPS: ToolGroup[] = ["product", "design", "claude"];

export default function ToolsPage() {
  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: jsonLd(
            {
              "@context": "https://schema.org",
              "@type": "ItemList",
              name: "Free tools",
              itemListElement: [...tools.map((t) => t.slug), skillsLibrary.slug].map((slug, i) => ({
                "@type": "ListItem",
                position: i + 1,
                url: `${siteUrl}/tools/${slug}`,
              })),
            },
            breadcrumbJsonLd([
              { name: "Home", path: "/" },
              { name: "Free tools", path: "/tools" },
            ]),
          ),
        }}
      />
      <PageHeader sky="edge" scene="tools"
        title="Free tools for sorting out a mess"
        lede="Small tools for planning, design and building with Claude. Each one runs in your browser, needs no sign-up and sends nothing anywhere."
      />

      {GROUPS.map((g) => (
        <Section key={g} id={g} data-section={toolGroupLabel[g]}>
          <SectionHead title={toolGroupLabel[g]} />
          <ul className={styles.grid}>
            {tools
              .filter((t) => t.group === g)
              .map((t) => (
                <li key={t.slug} className={styles.card}>
                  <Image src={`/posters/${t.slug}.webp`} alt="" width={1200} height={796} sizes="(max-width: 700px) 92vw, 400px" />
                  <h3 className={styles.cardName}>
                    <Link href={`/tools/${t.slug}`} className={styles.cardLink}>
                      {t.name}
                    </Link>
                  </h3>
                  <p className={styles.cardLine}>{t.description}</p>
                  <span className={styles.cardMore} aria-hidden="true">
                    Use it free →
                  </span>
                </li>
              ))}
            {g === "claude" ? (
              <li className={styles.card}>
                <Image src={`/posters/${skillsLibrary.slug}.webp`} alt="" width={1200} height={796} sizes="(max-width: 700px) 92vw, 400px" />
                <h3 className={styles.cardName}>
                  <Link href={`/tools/${skillsLibrary.slug}`} className={styles.cardLink}>
                    {skillsLibrary.name}
                  </Link>
                </h3>
                <p className={styles.cardLine}>{skillsLibrary.description}</p>
                <span className={styles.cardMore} aria-hidden="true">
                  Browse the skills →
                </span>
              </li>
            ) : null}
          </ul>
        </Section>
      ))}

      <NextStep
        href="/contact"
        title="Want a tool like these for your team?"
        premise="I design and build small internal tools as well as products. Tell me what you keep doing by hand."
      />
    </>
  );
}
