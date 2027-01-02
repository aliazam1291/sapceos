import type { Metadata } from "next";
import Figure from "@/components/Figure";
import { gallery } from "@/content/gallery";
import WorkGallery from "@/components/WorkGallery";
import Link from "next/link";
import { ButtonLink, NextStep, PageHeader, Readout, Section, SectionHead } from "@/components/ui";
import { smaakServices } from "@/content/smaak-services";
import { studio, studioKindLabel, studioPieces, studioServices } from "@/content/studio";
import { studioWork } from "@/lib/work";
import { results } from "@/content/results";
import { profile } from "@/content/profile";
import { breadcrumbJsonLd, jsonLd, personId } from "@/lib/seo";
import { identityKeywords, keywordsFor } from "@/lib/keywords";
import { siteUrl } from "@/lib/site";
import styles from "./smaak.module.scss";

/*
 * Smaak.ux, Ali's freelance studio. He asked for this page's copy to be a
 * little cheekier than the rest (2026-09-26); the joke is never on a client
 * and never on a number. Every client, deliverable and industry is from
 * PROFILE.md, and no outcome is claimed, because none is on file.
 */

const clients = studioPieces.filter((p) => p.status === "client");
const followers = results.find((r) => r.source.startsWith("Lean Multiverse"));
const others = gallery.filter((g) => !studioPieces.some((p) => p.cover === g.full));

const description = `Smaak.ux, the design studio Ali Azam Kazmi runs: websites, software, logos, brand identity, posters and graphic design. ${clients.length} clients so far.`;

export const metadata: Metadata = {
  title: { absolute: "Smaak.ux — Freelance Design Studio · Ali Azam Kazmi" },
  description,
  keywords: keywordsFor(
    [
      "Smaak.ux",
      "Smaak ux studio",
      "freelance designer portfolio India",
      "freelance web developer India",
      "logo designer India",
      "brand guidelines design",
      "poster and graphic design",
      "T-shirt design",
      "freelance UI UX designer New Delhi",
      "brand identity designer India",
      "pitch deck designer",
      "web3 brand design",
      "packaging and FMCG branding",
    ],
    identityKeywords,
  ),
  alternates: { canonical: "/smaak" },
  openGraph: {
    type: "website",
    title: "Smaak.ux — Freelance Design Studio",
    description,
    url: "/smaak",
    images: [{ url: "/opengraph-image", width: 1200, height: 630, alt: "Ali Azam Kazmi" }],
  },
};

export default function SmaakPage() {
  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: jsonLd(
            {
              "@context": "https://schema.org",
              "@type": "Organization",
              "@id": `${siteUrl}/smaak#studio`,
              name: studio.name,
              description: `Freelance product and design studio founded by ${profile.name} in ${studio.since}. Branding, website UI, product design and pitch decks.`,
              foundingDate: String(studio.since),
              founder: { "@id": personId },
              url: `${siteUrl}/smaak`,
              sameAs: [studio.behance, studio.figma],
              knowsAbout: [...studio.sectors],
              makesOffer: studio.services.map((name) => ({
                "@type": "Offer",
                itemOffered: { "@type": "Service", name },
              })),
            },
            breadcrumbJsonLd([
              { name: "Home", path: "/" },
              { name: "Smaak.ux", path: "/smaak" },
            ]),
          ),
        }}
      />

      <PageHeader sky="sunset" scene="design"
        label={`${studio.name}, my design studio`}
        title="Brands that look like they know what they’re doing"
        lede="Usually because, by the end, they do. Logos, websites, product screens and the deck you raise money with."
        actions={
          <>
            <ButtonLink href="/contact" primary>
              Start a project
            </ButtonLink>
            <ButtonLink href={studio.behance} external>
              Behance
            </ButtonLink>
            <ButtonLink href={studio.figma} external>
              Figma
            </ButtonLink>
          </>
        }
      />

      <Section id="services" data-section="Services">
        <SectionHead title="What the studio makes" />
        <ul className={styles.services}>
          {studioServices.map((sv) => (
            <li key={sv.name}>
              {sv.cover ? <Figure src={sv.cover} alt={sv.piece ?? sv.name} sizes="(max-width: 700px) 92vw, 25vw" /> : <span className={styles.plain} aria-hidden="true">{sv.name}</span>}
              <h3>{sv.name}</h3>
              <p>{sv.line}</p>
              <a href={sv.href} {...(sv.href.startsWith("http") ? { target: "_blank", rel: "noreferrer noopener" } : {})}>
                {sv.linkLabel}
                <span className="visually-hidden">: {sv.name}</span>
              </a>
            </li>
          ))}
        </ul>
        <nav aria-label="Service pages" className={styles.pages}>
          {smaakServices.map((sv) => (
            <Link key={sv.slug} href={`/smaak/${sv.slug}`}>
              {sv.service}
            </Link>
          ))}
        </nav>
      </Section>

      <Section id="clients" data-section="Clients">
        <SectionHead title="Who hired me, and for what" />
        <Readout
          label="The studio so far"
          items={[
            { value: studio.clients, suffix: "+", label: "Clients", note: `since ${studio.since}` },
            { value: studio.sectors.length, label: "Kinds of business", note: studio.sectors.join(", ") },
            ...(followers ? [{ value: followers.magnitude, suffix: "+", label: "Followers of the largest client brand", note: "Lean Multiverse" }] : []),
          ]}
        />
        <WorkGallery items={clients.map(studioWork)} />
      </Section>

      <Section id="more" data-section="More">
        <SectionHead title="Posters, templates and a mood board" />
        <WorkGallery
          items={others.map((g) => ({ id: g.texture, title: g.title, line: `${g.kind}.`, src: g.full, kind: g.kind, href: g.href, linkLabel: "See it on Behance" }))}
        />
      </Section>

      <NextStep href="/contact" title="Tell me what you need made" premise={`Run by ${profile.name}, alongside a full-time product job.`} />
    </>
  );
}
