import type { Metadata } from "next";
import Link from "next/link";
import PageForm from "@/components/space/PageForm";
import { ButtonLink, NextStep, PageHeader, Section, SectionHead } from "@/components/ui";
import { librarySkills, skillPacks, skillstackRepo } from "@/content/skills-library";
import { skillsLibrary } from "@/content/tools";
import { breadcrumbJsonLd, jsonLd, withOpenGraph } from "@/lib/seo";
import { siteUrl } from "@/lib/site";
import { skillLead } from "@/lib/skillLead";
import styles from "../pages.module.scss";

/*
 * The Claude skills library (2026-12-30): every skill in SkillStack, Ali's
 * open-source library, with a page of its own. Generated from the
 * repository (content/skills-library.ts), so the site and the repo agree.
 */

const path = `/tools/${skillsLibrary.slug}`;
const packLabel = (name: string) => name.replace(/-kit$/, "").replace(/^\w/, (c) => c.toUpperCase());

export const metadata: Metadata = withOpenGraph({
  title: { absolute: `Claude Skills Library — ${librarySkills.length} Free Agent Skills (SKILL.md) · SkillStack` },
  description: skillsLibrary.description,
  keywords: ["Claude skills library", "Claude Agent Skills", "SKILL.md examples", "Claude Code plugins", "SkillStack"],
  alternates: { canonical: path },
});

export default function SkillsLibraryPage() {
  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: jsonLd(
            {
              "@context": "https://schema.org",
              "@type": "ItemList",
              name: "SkillStack: Claude skills",
              numberOfItems: librarySkills.length,
              itemListElement: librarySkills.map((s, i) => ({
                "@type": "ListItem",
                position: i + 1,
                url: `${siteUrl}${path}/${s.slug}`,
                name: s.title,
              })),
            },
            breadcrumbJsonLd([
              { name: "Home", path: "/" },
              { name: "Free tools", path: "/tools" },
              { name: skillsLibrary.name, path },
            ]),
          ),
        }}
      />
      <PageHeader
        label="Free tool"
        plain="Free tool · Claude skills"
        title={`${librarySkills.length} Claude skills, free and open source.`}
        lede="SkillStack is my open-source library of Agent Skills for the whole product team. Install a pack in Claude Code with one command, or copy a single skill folder. MIT licensed."
        figure={<PageForm form="crystal" label="A slowly turning wireframe crystal." size={220} />}
        actions={
          <ButtonLink href={skillstackRepo} external primary>
            SkillStack on GitHub ↗
          </ButtonLink>
        }
      />

      <Section id="packs" data-section="Packs">
        <SectionHead label={`${skillPacks.length} packs`} title="Install a whole pack" />
        <pre className={styles.code}>{`/plugin marketplace add aliazam1291/skillstack
/plugin install product-kit@skillstack`}</pre>
        <nav className={styles.filters} aria-label="Skill packs" style={{ marginTop: "var(--space-6)" }}>
          {skillPacks.map((p) => (
            <a key={p.name} href={`#${p.name}`} className={styles.chip}>
              {packLabel(p.name)} · {librarySkills.filter((s) => s.pack === p.name).length}
            </a>
          ))}
        </nav>
      </Section>

      {skillPacks.map((p) => {
        const list = librarySkills.filter((s) => s.pack === p.name).map((s) => ({ ...s, lead: skillLead(s) }));
        if (!list.length) return null;
        return (
          <Section key={p.name} id={p.name} data-section={packLabel(p.name)}>
            <SectionHead label={`${p.name} · ${list.length} skills`} title={p.description.split(":")[0]} />
            <ul className={`${styles.grid} ${styles.compact}`}>
              {list.map((s) => (
                <li key={s.slug} className={styles.card}>
                  <span className={styles.cardKind}>{s.slug}</span>
                  <h3 className={styles.cardName}>
                    <Link href={`${path}/${s.slug}`} className={styles.cardLink}>
                      {s.title}
                    </Link>
                  </h3>
                  <p className={styles.cardLine}>{s.lead.length > 160 ? `${s.lead.slice(0, 157).replace(/\s+\S*$/, "")}…` : s.lead}</p>
                </li>
              ))}
            </ul>
          </Section>
        );
      })}

      <NextStep
        href="/tools/claude-skill-generator"
        label="Next · Skill generator"
        title="Write a skill of your own"
        premise="Turn a task you repeat into a SKILL.md, checked against the Agent Skills rules as you type."
      />
    </>
  );
}
