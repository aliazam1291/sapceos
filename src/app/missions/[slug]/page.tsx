import type { Metadata } from "next";
import { notFound } from "next/navigation";
import {
  Body,
  ButtonLink,
  NextStep,
  PageHeader,
  Pager,
  Row,
  Section,
  SectionHead,
  Status,
  TagRow,
  ui,
} from "@/components/ui";
import ReportNav, { ReportLayout } from "@/components/ReportNav";
import ListingRecord from "@/components/ListingRecord";
import ResultValue from "@/components/ResultValue";
import { proofLabel, proofOf } from "@/lib/success";
import RelatedWriting from "@/components/RelatedWriting";
import Blueprint from "@/components/Blueprint";
import Figure from "@/components/Figure";
import { sectionSlug } from "@/lib/slug";
import { getMission, missions } from "@/content/missions";
import { breadcrumbJsonLd, describe, jsonLd, missionJsonLd, shareCard } from "@/lib/seo";
import { domainKeywords, identityKeywords, keywordsFor } from "@/lib/keywords";

type Params = { params: Promise<{ slug: string }> };

export function generateStaticParams() {
  return missions.map((m) => ({ slug: m.slug }));
}

export async function generateMetadata({ params }: Params): Promise<Metadata> {
  const { slug } = await params;
  const mission = getMission(slug);
  if (!mission) return {};
  // Measured results only: the signals also hold labels ("Stage", "Scope")
  // that read as "Full stack scope." in a search snippet.
  const facts = (mission.results ?? []).map((r) => `${r.value} ${r.label.toLowerCase()}`).join(", ");
  const description = mission.seo?.description ?? describe(mission.premise, `${facts ? `${facts}. ` : ""}A product case study by Ali Azam Kazmi.`);
  // Absolute: the layout's "— Ali Azam Kazmi" template pushed long mission
  // titles past 75 characters; Google truncates at ~60.
  // Long product names drop the byline rather than truncate mid-name.
  const full = `${mission.title} — Case Study · Ali Azam Kazmi`;
  const title = full.length <= 62 ? full : `${mission.title} — Case Study`;
  return {
    title: { absolute: title },
    description,
    keywords: keywordsFor(mission.seo?.keywords ?? [], [mission.title, `${mission.title} case study`, mission.org, ...mission.stack], identityKeywords, domainKeywords, ["product case study", "product engineering case study"]),
    alternates: { canonical: `/missions/${mission.slug}` },
    openGraph: {
      type: "article",
      title: `${mission.title} — Case Study`,
      description,
      url: `/missions/${mission.slug}`,
      // The report's own revision date where one is on file; none is invented.
      modifiedTime: mission.updated,
      authors: ["Ali Azam Kazmi"],
      // Only when there is a cover: an explicit `images: undefined` removed
      // the root opengraph-image from the four missions without one.
      // A mission without a cover gets a card with its own title (2026-12-16).
      images: mission.cover
        ? [{ url: mission.cover, width: 1200, height: 675, alt: `${mission.title} interface` }]
        : [{ url: shareCard("missions", mission.slug), width: 1200, height: 630, alt: `${mission.title} — Case Study` }],
    },
    twitter: { card: "summary_large_image", title: mission.title, description },
  };
}

export default async function MissionReport({ params }: Params) {
  const { slug } = await params;
  const mission = getMission(slug);
  if (!mission) notFound();

  const index = missions.findIndex((m) => m.slug === mission.slug);
  const next = missions[(index + 1) % missions.length];
  const prev = missions[(index - 1 + missions.length) % missions.length];

  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: jsonLd(
            missionJsonLd(mission),
            breadcrumbJsonLd([
              { name: "Home", path: "/" },
              { name: "Projects", path: "/missions" },
              { name: mission.title, path: `/missions/${mission.slug}` },
            ]),
          ),
        }}
      />
      <PageHeader
        label={mission.org}
        title={mission.title}
        lede={mission.premise}
        figure={mission.cover ? <Figure src={mission.cover} alt={`${mission.title}: the interface`} priority /> : undefined}
      />
      <Pager
        unit="Project"
        index={index}
        total={missions.length}
        prev={{ href: `/missions/${prev.slug}`, title: prev.title }}
        next={{ href: `/missions/${next.slug}`, title: next.title }}
      />
      <Section>
        <dl className={ui.manifest}>
          <div className={ui.manifestCell}>
            <dt>Status</dt>
            <dd>
              <Status idle={mission.status !== "active"}>{mission.status === "active" ? "Active" : "Shipped"}</Status>
            </dd>
          </div>
          <div className={ui.manifestCell}>
            <dt>Owned</dt>
            <dd>{mission.role}</dd>
          </div>
          {mission.signals.map((sig) => (
            <div key={sig.label} className={ui.manifestCell} data-big={/\d/.test(sig.value) || undefined}>
              <dt>{sig.label}</dt>
              <dd>{sig.value}</dd>
            </div>
          ))}
          {mission.links?.length ? (
            <div className={ui.manifestCell}>
              <dt>Open it</dt>
              <dd>
                {mission.links.map((l) => (
                  <a key={l.href} href={l.href} target="_blank" rel="noreferrer noopener" className={ui.manifestLink}>
                    {l.label}
                    <span aria-hidden="true"> ↗</span>
                  </a>
                ))}
              </dd>
            </div>
          ) : null}
          {mission.behance ? (
            <div className={ui.manifestCell}>
              <dt>Case study</dt>
              <dd>
                <a href={mission.behance} target="_blank" rel="noopener" className={ui.manifestLink}>
                  Read it on Behance
                  <span aria-hidden="true"> ↗</span>
                </a>
              </dd>
            </div>
          ) : null}
          <div className={`${ui.manifestCell} ${ui.manifestWide}`}>
            <dt>Stack</dt>
            <dd>
              <TagRow items={mission.stack} />
            </dd>
          </div>
        </dl>
        <section className={ui.results} aria-label="Results" data-state={mission.results?.length ? "measured" : "pending"}>
          <p className={ui.resultsLabel}>
            <span className={ui.resultsTitle}>Results</span>
            <span className={ui.resultsState} data-proof={proofOf(mission)}>
              {proofLabel(mission)}
            </span>
          </p>
          {mission.results?.length ? (
            <dl className={ui.resultsGrid}>
              {mission.results.map((r) => (
                <div key={r.label} className={ui.resultCell}>
                  <dd className={ui.resultValue}>
                    <ResultValue value={r.value} />
                  </dd>
                  <dt className={ui.resultLabel}>
                    {r.label}
                    {r.source ? <span className={ui.resultSource}> · {r.source}</span> : null}
                  </dt>
                </div>
              ))}
            </dl>
          ) : null}
          {mission.listing ? <ListingRecord listing={mission.listing} /> : null}
          {mission.measure?.length && mission.results?.length ? (
            <p className={ui.measureNote}>Next to measure</p>
          ) : null}
          {mission.measure?.length ? (
            <ul className={ui.measureList}>
              {mission.measure.map((it) => (
                <li key={it}>{it}</li>
              ))}
            </ul>
          ) : null}
          {!mission.results?.length && !mission.measure?.length ? (
            <p className={ui.measureNote}>Shipped. No public number was recorded for it.</p>
          ) : null}
        </section>
        {mission.ownership ? (
          <section className={ui.ownership} aria-label="Ownership">
            {(
              [
                ["decided", "I decided"],
                ["built", "I built"],
                ["withTeam", "With the team"],
              ] as const
            ).map(([key, label]) =>
              mission.ownership?.[key]?.length ? (
                <div key={key} className={ui.ownCell}>
                  <p className={ui.ownLabel}>{label}</p>
                  <ul className={ui.ownList}>
                    {mission.ownership[key]!.map((it) => (
                      <li key={it}>{it}</li>
                    ))}
                  </ul>
                </div>
              ) : null,
            )}
          </section>
        ) : null}
      </Section>
      {mission.blueprint ? (
        <Section id="how-it-works" data-section="How it works">
          <SectionHead title="How it works" />
          <Blueprint blueprint={mission.blueprint} />
        </Section>
      ) : null}

      <ReportLayout>
        <ReportNav labels={mission.report.map((s) => s.label)} />
        <div className={ui.rows}>
          {mission.report.map((section) => (
            <div key={section.label} id={sectionSlug(section.label)} data-section={section.label}>
              <Row label={section.label} heading="h2">
                <Body value={section.body} />
              </Row>
            </div>
          ))}
          <RelatedWriting href={`/missions/${mission.slug}`} />
        </div>
      </ReportLayout>

      <Section>
        <div className={ui.buttonRow}>
          <ButtonLink href="/contact" primary>
            Get in touch
          </ButtonLink>
          <ButtonLink href="/Ali_Azam_Kazmi_.pdf" external>
            Résumé (PDF)
          </ButtonLink>
          <ButtonLink href="/missions">All projects</ButtonLink>
        </div>
      </Section>

      <NextStep href={`/missions/${next.slug}`} title={next.title} premise={next.premise} />
    </>
  );
}
