import type { Metadata } from "next";
import Link from "next/link";
import PageForm from "@/components/space/PageForm";
import { NextStep, PageHeader, Section, SectionHead } from "@/components/ui";
import { skillsLibrary, toolGroupLabel, tools, type ToolGroup } from "@/content/tools";
import { librarySkills } from "@/content/skills-library";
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
  "Free tools by Ali Azam Kazmi: a CLAUDE.md generator, a Claude skill generator, an MCP config builder, 72 open-source Claude skills, and RICE, user story and sprint capacity tools for product managers.";

export const metadata: Metadata = withOpenGraph({
  title: { absolute: "Free Claude Code and Product Management Tools · Ali Azam Kazmi" },
  description,
  alternates: { canonical: "/tools" },
});

const GROUPS: ToolGroup[] = ["claude", "product"];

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
      <PageHeader
        label="Free tools"
        plain="Free tools"
        title="Free tools for Claude Code and product work"
        lede="Small tools I wanted while building with Claude and planning sprints. Each one runs in your browser, needs no sign-up and sends nothing anywhere."
        figure={<PageForm form="crystal" label="A slowly turning wireframe crystal." size={240} />}
      />

      {GROUPS.map((g) => (
        <Section key={g} id={g} data-section={g === "claude" ? "Claude" : "Product"}>
          <SectionHead label={`${tools.filter((t) => t.group === g).length + (g === "claude" ? 1 : 0)} tools`} title={toolGroupLabel[g]} />
          <ul className={styles.grid}>
            {tools
              .filter((t) => t.group === g)
              .map((t) => (
                <li key={t.slug} className={styles.card}>
                  <span className={styles.cardKind}>Free tool</span>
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
                <span className={styles.cardKind}>{librarySkills.length} skills</span>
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
        label="Next · Contact"
        title="Want a tool like these for your team?"
        premise="I design and build small internal tools as well as products. Tell me what you keep doing by hand."
      />
    </>
  );
}
