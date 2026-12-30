import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import PageForm from "@/components/space/PageForm";
import ToolMount from "@/components/tools/ToolMount";
import { NextStep, PageHeader, Section, SectionHead } from "@/components/ui";
import { getTool, skillsLibrary, toolGroupLabel, tools } from "@/content/tools";
import { breadcrumbJsonLd, faqJsonLd, jsonLd, toolJsonLd, withOpenGraph } from "@/lib/seo";
import styles from "../pages.module.scss";

type Params = { params: Promise<{ slug: string }> };

export const dynamicParams = false;

export function generateStaticParams() {
  return tools.map((t) => ({ slug: t.slug }));
}

export async function generateMetadata({ params }: Params): Promise<Metadata> {
  const { slug } = await params;
  const tool = getTool(slug);
  if (!tool) return {};
  return withOpenGraph({
    title: { absolute: tool.title },
    description: tool.description,
    keywords: tool.keywords,
    alternates: { canonical: `/tools/${tool.slug}` },
  });
}

/*
 * One free tool (2026-12-30), in the shape every tool page keeps: a keyword
 * title, a one-line H1, the tool, a worked example, four questions, links to
 * the other tools and one soft call to action.
 */
export default async function ToolPage({ params }: Params) {
  const { slug } = await params;
  const tool = getTool(slug);
  if (!tool) notFound();
  const path = `/tools/${tool.slug}`;
  const siblings = tools.filter((t) => t.slug !== tool.slug);

  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: jsonLd(
            toolJsonLd({
              name: tool.name,
              description: tool.description,
              path,
              category: tool.group === "claude" ? "DeveloperApplication" : "BusinessApplication",
            }),
            faqJsonLd(tool.faqs),
            breadcrumbJsonLd([
              { name: "Home", path: "/" },
              { name: "Free tools", path: "/tools" },
              { name: tool.name, path },
            ]),
          ),
        }}
      />
      <PageHeader
        label="Free tool"
        plain={`Free tool · ${toolGroupLabel[tool.group]}`}
        title={tool.h1}
        lede={tool.intro}
        figure={<PageForm form={tool.group === "claude" ? "crystal" : "truss"} label="A slowly turning wireframe form." size={220} />}
      />

      <Section id="tool" data-section="Tool">
        <ToolMount slug={tool.slug} />
      </Section>

      <Section id="example" data-section="Example">
        <SectionHead label="Worked example" title={tool.example.title} />
        <div className={styles.example}>
          <ul className={styles.exampleList}>
            {tool.example.input.map((l) => (
              <li key={l}>{l}</li>
            ))}
          </ul>
          <pre className={styles.pre}>{tool.example.output}</pre>
        </div>
      </Section>

      <Section id="questions" data-section="Questions">
        <SectionHead label={`${tool.faqs.length} questions`} title="Common questions" />
        <dl className={styles.faq}>
          {tool.faqs.map((f) => (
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

      <Section id="more-tools" data-section="More tools">
        <SectionHead
          label="More free tools"
          title="Other tools on this site"
          action={
            <Link href="/tools" className={styles.cardMore}>
              All tools →
            </Link>
          }
        />
        <ul className={styles.siblings}>
          {siblings.map((t) => (
            <li key={t.slug}>
              <Link href={`/tools/${t.slug}`}>{t.name}</Link>
            </li>
          ))}
          <li>
            <Link href={`/tools/${skillsLibrary.slug}`}>{skillsLibrary.name}</Link>
          </li>
        </ul>
      </Section>

      {tool.group === "claude" ? (
        <NextStep
          href={`/tools/${skillsLibrary.slug}`}
          label="Next · Skills library"
          title="72 Claude skills, free and open source"
          premise="SkillStack: design, marketing, SEO, frontend, mobile, backend, product and Blender skills you can install in one command."
        />
      ) : (
        <NextStep
          href="/hire"
          label="Next · For recruiters"
          title="Hiring a product manager?"
          premise="The brief for recruiters covers the products I have owned and what they changed, in thirty seconds."
        />
      )}
    </>
  );
}
