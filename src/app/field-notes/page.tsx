import Crumbs from "@/components/Crumbs";
import type { Metadata } from "next";
import NoteFlight from "@/components/NoteFlight";
import Drone from "@/components/Drone";
import CaseStudyIndex, { missionRow, pieceRow, ventureRow } from "@/components/CaseStudyIndex";
import { NextStep, PageHeader, Section, SectionHead, ui } from "@/components/ui";
import { fieldNotes } from "@/content/field-notes";
import { missions } from "@/content/missions";
import { venture } from "@/content/venture";
import { listedWriting } from "@/content/writing";
import { contentKeywords, identityKeywords, keywordsFor, roleKeywords } from "@/lib/keywords";
import { jsonLd, personId, siteId } from "@/lib/seo";
import { siteUrl } from "@/lib/site";
import Comms from "@/components/Comms";
import { plainName } from "@/content/pages";

/*
 * "Case Studies" in the nav (2026-11-19). Ali: "case studies not seen on my
 * website". This page used to hold only the six teardowns of other
 * companies' products, and said so ("not case studies for hire"); his own
 * product case studies were under Projects and nowhere a reader looking for
 * case studies would land. Now his own work comes first — products he owns,
 * then client builds — and the teardowns follow as their own section.
 *
 * 2026-12-16: every case study on the site is listed here now. DumbMoney
 * joins his own work, and the AI case studies published under /writing get a
 * section; a new one appears by itself once it is published.
 */
const own = [
  ...missions.filter((m) => m.group === "owned").map(missionRow),
  ventureRow(venture),
  ...missions.filter((m) => m.group === "client").map(missionRow),
];
const ai = listedWriting
  .filter((p) => p.kind === "case study" && p.outlet === "Space OS")
  .sort((a, b) => (a.date < b.date ? 1 : -1))
  .map(pieceRow);

export const metadata: Metadata = {
  title: { absolute: "Product Management Case Studies · Ali Azam Kazmi" },
  description:
    "Product management case studies by Ali Azam Kazmi: products he owns, AI product case studies, and teardowns of Uber, Flipkart, Linear and quick commerce.",
  keywords: keywordsFor(
    ["product case studies", "product manager case study", "product owner portfolio", "UX case study", "product management case study", "AI product case study", "B2B SaaS case study"],
    [...own, ...ai].map((r) => `${r.title} case study`),
    identityKeywords,
    contentKeywords,
    roleKeywords,
  ),
  alternates: { canonical: "/field-notes" },
  openGraph: {
    title: "Case Studies — Ali Azam Kazmi",
    description: "Products I own, AI product case studies, then teardowns of products I don't work on.",
    url: "/field-notes",
    images: [{ url: "/opengraph-image", width: 1200, height: 630, alt: "Ali Azam Kazmi — case studies" }],
  },
};

function collectionJsonLd() {
  const items = [
    ...[...own, ...ai].map((r) => ({ url: `${siteUrl}${r.href}`, name: `${r.title} — Case Study` })),
    ...fieldNotes.map((n) => ({ url: `${siteUrl}/field-notes/${n.slug}`, name: n.title })),
  ];
  return {
    "@context": "https://schema.org",
    "@type": "CollectionPage",
    "@id": `${siteUrl}/field-notes`,
    url: `${siteUrl}/field-notes`,
    name: "Case Studies — Ali Azam Kazmi",
    about: { "@id": personId },
    author: { "@id": personId },
    isPartOf: { "@id": siteId },
    mainEntity: {
      "@type": "ItemList",
      numberOfItems: items.length,
      itemListElement: items.map((it, i) => ({ "@type": "ListItem", position: i + 1, url: it.url, name: it.name })),
    },
  };
}

export default function FieldNotesPage() {
  return (
    <>
      <Crumbs name="Case studies" path="/field-notes" />
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: jsonLd(collectionJsonLd()) }} />
      <PageHeader
        label="Field Notes"
        plain={plainName["/field-notes"]}
        title="Case studies: my products first, then other people's"
        lede="Products I own, written up as problem, approach, ownership and results. Then AI case studies, and teardowns of products I don't work on."
        figure={<Drone src={fieldNotes[0].cover} seed={fieldNotes[0].slug} tag="FN-01" sub="case study" label={fieldNotes[0].title} priority />}
      />
      <div className={ui.pageComms}>
        <Comms at="fieldNotes" />
      </div>

      <Section id="product-case-studies" data-section="My work">
        <SectionHead label="01 / My work" title="Product case studies" />
        <CaseStudyIndex rows={own} />
      </Section>

      {ai.length ? (
        <Section id="ai-case-studies" data-section="AI">
          <SectionHead label="02 / AI" title="AI product case studies" />
          <CaseStudyIndex rows={ai} />
        </Section>
      ) : null}

      <Section id="teardowns" data-section="Teardowns">
        <SectionHead label="03 / Teardowns" title="Products I don't work on, read closely" />
        <NoteFlight notes={fieldNotes} />
      </Section>
      <NextStep
        href="/missions"
        label="Next · Projects"
        title="Every project, with results"
        premise="The full list of platforms and products shipped, sorted by what was measured."
      />
    </>
  );
}
