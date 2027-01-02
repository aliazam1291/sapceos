import type { Metadata } from "next";
import WorkGallery from "@/components/WorkGallery";
import { ButtonLink, NextStep, PageHeader, Readout, Section } from "@/components/ui";
import { studio, studioAlso, studioPieces } from "@/content/studio";
import { studioWork } from "@/lib/work";
import { results } from "@/content/results";
import { identityKeywords, keywordsFor, skillKeywords } from "@/lib/keywords";
import { breadcrumbJsonLd, jsonLd, withOpenGraph } from "@/lib/seo";

export const metadata: Metadata = withOpenGraph({
  title: "Design Work — Brand, Web & Product UI",
  description:
    "Smaak.ux, Ali Azam Kazmi's design studio since 2023: brand identities, pitch decks, websites and product UI for ten clients, Lean Multiverse among them.",
  keywords: keywordsFor(identityKeywords, skillKeywords, [
    "Smaak.ux",
    "freelance product designer",
    "brand identity designer New Delhi",
    "pitch deck design",
    "Figma UI design",
    ...studioPieces.map((p) => p.title),
  ]),
  alternates: { canonical: "/studio" },
});

/**
 * The studio — the freelance practice, as a deck of its own (2026-09-19).
 *
 * Ali: "you didn't add my freelancing experience". It was on the site as a
 * logo grid; a recruiter saw eight marks and none of the work. This page
 * projects the work: the eight Smaak.ux clients (deliverable as PROFILE.md
 * states it — nothing about outcomes, because nothing is on file) and the
 * brand and product pieces from Behance. Projects are holograms, so each
 * piece stands on its own projector; where a client has no cover on file,
 * the mark itself is projected.
 *
 * The voice is the PM's: every brief is a decision about what to say first
 * and a thing that shipped, not a list of tools.
 */
export default function StudioPage() {
  const followers = results.find((r) => r.source.startsWith("Lean Multiverse"));

  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: jsonLd(
            breadcrumbJsonLd([
              { name: "Home", path: "/" },
              { name: "Design work", path: "/studio" },
            ]),
          ),
        }}
      />
      <PageHeader sky="cover" scene="design"
        title="Design work"
        lede={`Brands, websites and product screens. Client work is through ${studio.name}, the studio I have run since ${studio.since}. The rest are my own projects.`}
        actions={
          <>
            <ButtonLink href="/smaak" primary>
              Hire the studio
            </ButtonLink>
            <ButtonLink href={studio.behance} external>
              Behance
            </ButtonLink>
          </>
        }
      />
      <Section id="work" data-section="Work">
        <WorkGallery items={studioPieces.map(studioWork)} filter />
      </Section>
      <Section id="numbers" data-section="Numbers">
        <Readout
          label="The studio so far"
          items={[
            { value: studio.clients, suffix: "+", label: "Clients" },
            { value: studio.sectors.length, label: "Kinds of business", note: studio.sectors.join(", ") },
            ...(followers ? [{ value: followers.magnitude, suffix: "+", label: "Followers of the largest client brand", note: "Lean Multiverse" }] : []),
          ]}
        />
        <p>
          Also on Behance:{" "}
          {studioAlso.map((a, i) => (
            <span key={a.href}>
              {i > 0 ? ", " : ""}
              <a href={a.href} target="_blank" rel="noreferrer noopener">
                {a.title}
              </a>
            </span>
          ))}
          .
        </p>
      </Section>
      <NextStep href="/missions" title="The products behind the day job" premise="The problem, the decisions and what shipped on each." />
    </>
  );
}
