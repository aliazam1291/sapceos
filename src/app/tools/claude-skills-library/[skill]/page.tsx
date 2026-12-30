import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ButtonLink, NextStep, PageHeader, Section, SectionHead } from "@/components/ui";
import { librarySkills, skillstackRepo } from "@/content/skills-library";
import { skillsLibrary } from "@/content/tools";
import { breadcrumbJsonLd, clipDescription, faqJsonLd, jsonLd, withOpenGraph } from "@/lib/seo";
import { siteUrl } from "@/lib/site";
import { skillLead } from "@/lib/skillLead";
import styles from "../../pages.module.scss";

type Params = { params: Promise<{ skill: string }> };

export const dynamicParams = false;

export function generateStaticParams() {
  return librarySkills.map((s) => ({ skill: s.slug }));
}

const base = `/tools/${skillsLibrary.slug}`;
const get = (slug: string) => librarySkills.find((s) => s.slug === slug);

export async function generateMetadata({ params }: Params): Promise<Metadata> {
  const { skill } = await params;
  const s = get(skill);
  if (!s) return {};
  const lead = `Free Claude skill: ${skillLead(s)}`;
  return withOpenGraph({
    title: { absolute: `${s.title} — Free Claude Skill (SKILL.md) · SkillStack` },
    description: clipDescription(lead.length < 70 ? `${lead} Open source, under the MIT licence.` : lead),
    keywords: [`${s.slug} Claude skill`, `${s.title} SKILL.md`, "Claude Agent Skills", s.pack],
    alternates: { canonical: `${base}/${s.slug}` },
  });
}

/*
 * One SkillStack skill (2026-12-30). Everything here is read from the skill's
 * own SKILL.md in the repository: its description, first paragraph, section
 * headings and bundled files. The install lines are the repository's own.
 */
export default async function SkillPage({ params }: Params) {
  const { skill } = await params;
  const s = get(skill);
  if (!s) notFound();
  const path = `${base}/${s.slug}`;
  const siblings = librarySkills.filter((x) => x.pack === s.pack && x.slug !== s.slug);
  const faqs = [
    {
      q: `Is the ${s.title} skill free?`,
      a: ["Yes. It is part of SkillStack, an open-source library under the MIT licence, so you can use, change and share it."],
    },
    {
      q: "How do I install it in Claude Code?",
      a: [`Add the marketplace with /plugin marketplace add aliazam1291/skillstack, then run /plugin install ${s.pack}@skillstack. To install this skill alone, copy its folder into ~/.claude/skills/.`],
    },
    {
      q: "Does it work in claude.ai and the Claude API?",
      a: ["Yes. SkillStack uses only portable frontmatter, so the same folder works in Claude Code, claude.ai and the API. In claude.ai, upload the skill's zip from the latest release; code execution has to be on."],
    },
    {
      q: "When does Claude use it?",
      a: ["Claude loads a skill only when your request matches its description. You can also call it directly, for example " + `/${s.pack}:${s.slug}.`],
    },
  ];

  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: jsonLd(
            {
              "@context": "https://schema.org",
              "@type": "SoftwareSourceCode",
              name: s.title,
              description: s.description,
              codeRepository: skillstackRepo,
              url: `${siteUrl}${path}`,
              license: "https://opensource.org/licenses/MIT",
              programmingLanguage: "Markdown",
              isAccessibleForFree: true,
            },
            faqJsonLd(faqs),
            breadcrumbJsonLd([
              { name: "Home", path: "/" },
              { name: "Free tools", path: "/tools" },
              { name: skillsLibrary.name, path: base },
              { name: s.title, path },
            ]),
          ),
        }}
      />
      <PageHeader
        label="Claude skill"
        plain={`Claude skill · ${s.pack}`}
        title={s.title}
        lede={skillLead(s)}
        actions={
          <ButtonLink href={`${skillstackRepo}/tree/main/${s.path}`} external primary>
            Open the SKILL.md ↗
          </ButtonLink>
        }
      />

      <Section id="when" data-section="When">
        <SectionHead label="When Claude uses it" title="What it does" />
        <div className={styles.body}>
          <p>{s.description}</p>
        </div>
      </Section>

      {s.sections.length || s.files.length ? (
        <Section id="inside" data-section="Inside">
          <SectionHead label="Inside the skill" title="What it covers" />
          <div className={styles.example}>
            {s.sections.length ? (
              <ul className={styles.list}>
                {s.sections.map((h) => (
                  <li key={h}>{h}</li>
                ))}
              </ul>
            ) : null}
            {s.files.length ? (
              <pre className={styles.pre}>{[`${s.slug}/`, "  SKILL.md", ...s.files.map((f) => `  ${f}`)].join("\n")}</pre>
            ) : null}
          </div>
        </Section>
      ) : null}

      <Section id="install" data-section="Install">
        <SectionHead label="Install" title="Add it to Claude Code" />
        <pre className={styles.code}>{`/plugin marketplace add aliazam1291/skillstack
/plugin install ${s.pack}@skillstack`}</pre>
        <p className={styles.cardLine} style={{ margin: "var(--space-4) 0" }}>
          Or copy just this skill:
        </p>
        <pre className={styles.code}>{`git clone https://github.com/aliazam1291/skillstack.git
cp -r skillstack/${s.path} ~/.claude/skills/`}</pre>
      </Section>

      <Section id="questions" data-section="Questions">
        <SectionHead label="4 questions" title="Common questions" />
        <dl className={styles.faq}>
          {faqs.map((f) => (
            <div key={f.q} className={styles.faqRow}>
              <dt>{f.q}</dt>
              <dd>
                {f.a.map((p) => (
                  <p key={p}>{p}</p>
                ))}
              </dd>
            </div>
          ))}
        </dl>
      </Section>

      {siblings.length ? (
        <Section id="pack" data-section="Same pack">
          <SectionHead
            label={`${s.pack} · ${siblings.length + 1} skills`}
            title="More skills in this pack"
            action={
              <Link href={base} className={styles.cardMore}>
                All {librarySkills.length} skills →
              </Link>
            }
          />
          <ul className={styles.siblings}>
            {siblings.map((x) => (
              <li key={x.slug}>
                <Link href={`${base}/${x.slug}`}>{x.title}</Link>
              </li>
            ))}
          </ul>
        </Section>
      ) : null}

      <NextStep
        href="/tools/claude-md-generator"
        label="Next · Free tool"
        title="Write a CLAUDE.md for your project"
        premise="The other half of a good Claude Code setup: the rules it reads every session."
      />
    </>
  );
}
