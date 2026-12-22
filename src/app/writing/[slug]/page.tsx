import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import PageForm from "@/components/space/PageForm";
import AuthorBio from "@/components/AuthorBio";
import { Body, ButtonLink, DraftFlag, NextStep, PageHeader, Section, ui } from "@/components/ui";
import { plainKind } from "@/content/pages";
import { hostedWriting, isLive } from "@/content/writing";
import { breadcrumbJsonLd, describe, jsonLd, namedTitle, pieceJsonLd, shareCard } from "@/lib/seo";
import { contentKeywords, identityKeywords, keywordsFor, roleKeywords, aiKeywords } from "@/lib/keywords";
import { plainBody } from "@/lib/bodyText";
import styles from "../writing.module.scss";

/*
 * A piece written and hosted here (2026-09-21). Same shape as a field note
 * — header, prose, the hand-off — with the transmitter truss as its object.
 * A draft (status "draft") builds and renders in development so Ali can read
 * it at /writing/<slug> on his own server; in production it is a 404, off
 * the index and out of the sitemap until he flips it to "published".
 */
type Params = { params: Promise<{ slug: string }> };

const fmt = (iso: string) => new Date(iso + "T00:00:00Z").toLocaleDateString("en-GB", { day: "2-digit", month: "short", year: "numeric", timeZone: "UTC" });

export function generateStaticParams() {
  return hostedWriting.filter(isLive).map((p) => ({ slug: p.slug! }));
}

export async function generateMetadata({ params }: Params): Promise<Metadata> {
  const { slug } = await params;
  const piece = hostedWriting.find((p) => p.slug === slug);
  if (!piece || !isLive(piece)) return {};
  const description = piece.description ?? describe(piece.line, "By Ali Azam Kazmi.");
  return {
    title: { absolute: namedTitle(piece.title) },
    description,
    // The AI set only on the pieces that are about AI — a keyword with no
    // page behind it is what engines score as spam (2026-09-23).
    keywords: keywordsFor(
      [piece.title, ...(piece.keywords ?? [])],
      /\bAI\b|agent|PRD|model/i.test(`${piece.title} ${piece.line}`) ? aiKeywords : [],
      contentKeywords,
      identityKeywords,
      roleKeywords.slice(0, 6),
    ),
    alternates: { canonical: `/writing/${piece.slug}` },
    openGraph: {
      type: "article",
      title: piece.title,
      description,
      url: `/writing/${piece.slug}`,
      publishedTime: piece.date,
      modifiedTime: piece.updated ?? piece.date,
      authors: ["Ali Azam Kazmi"],
      // A drawn cover where the piece has one (2026-12-03); otherwise a card
      // carrying its own title, so a shared link never unfurls as the home page.
      images: [
        piece.cover
          ? { url: piece.cover, width: 1200, height: 630, alt: piece.title }
          : { url: shareCard("writing", slug), width: 1200, height: 630, alt: piece.title },
      ],
    },
    twitter: { card: "summary_large_image", title: piece.title, description, images: [piece.cover ?? shareCard("writing", slug)] },
  };
}

export default async function WritingPiece({ params }: Params) {
  const { slug } = await params;
  const piece = hostedWriting.find((p) => p.slug === slug);
  if (!piece || !piece.body || !isLive(piece)) notFound();

  // Next: the piece after this one, newest to oldest and round again. Every
  // page used to hand on to the newest piece, so the older ones were linked
  // from the index alone, and Google had found nine of them without ever
  // visiting one (Search Console, 2026-12-22).
  const ring = hostedWriting.filter(isLive).sort((a, b) => (a.date < b.date ? 1 : -1));
  const next = ring.length > 1 ? ring[(ring.indexOf(piece) + 1) % ring.length] : undefined;

  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: jsonLd(
            pieceJsonLd(piece),
            breadcrumbJsonLd([
              { name: "Home", path: "/" },
              { name: "Writing", path: "/writing" },
              { name: piece.title, path: `/writing/${piece.slug}` },
            ]),
          ),
        }}
      />
      <PageHeader
        label={`Writing · ${piece.kind} · ${piece.updated ? `updated ${fmt(piece.updated)}` : fmt(piece.date)}`}
        plain={piece.kind === "guide" ? plainKind.guide : piece.kind === "case study" ? plainKind.caseStudy : plainKind.essay}
        title={piece.title}
        lede={piece.line}
        figure={<PageForm form="truss" label="A slowly turning wireframe transmitter truss." size={240} />}
      />

      <Section>
        {piece.status === "draft" ? (
          <div className={ui.notice} data-reveal>
            <DraftFlag note="draft — development only" />
            <p className={ui.noticeText}>This piece is a draft. It renders here for review and is not published, indexed or in the sitemap.</p>
          </div>
        ) : null}
        {piece.cover ? (
          // The piece's drawn cover: a wireframe figure, so a hairline frame
          // and no card. Below the header, so lazy: the title stays the LCP.
          <figure className={styles.cover}>
            <Image src={piece.cover} alt={`Cover: ${piece.title}`} width={1200} height={630} sizes="(max-width: 900px) 100vw, 760px" />
          </figure>
        ) : null}
        {/* Who, when, how long: the header's label shows only the kind. */}
        <p className={styles.byline}>
          <span>Ali Azam Kazmi</span>
          <span>
            {piece.updated ? "Updated " : ""}
            <time dateTime={piece.updated ?? piece.date}>{fmt(piece.updated ?? piece.date)}</time>
          </span>
          <span>{Math.max(1, Math.round(plainBody(piece.body).split(/\s+/).length / 230))} min read</span>
        </p>
        <div className={ui.prose}>
          <Body value={piece.body} subheadLevel="h2" />
        </div>
        {piece.related ? (
          <p className={styles.related} style={{ marginTop: "var(--space-8)" }}>
            <Link href={piece.related.href}>{piece.related.label} →</Link>
          </p>
        ) : null}
        <AuthorBio />
        <div className={ui.buttonRow} style={{ marginTop: "var(--space-12)" }}>
          <ButtonLink href="/writing">← All writing</ButtonLink>
          <ButtonLink href="/contact">Get in touch</ButtonLink>
        </div>
      </Section>

      {next ? <NextStep href={next.href} label={`Next · ${next.kind}`} title={next.title} premise={next.line} /> : null}
    </>
  );
}
