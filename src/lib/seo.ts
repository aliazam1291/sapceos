import { aiTools, links, profile } from "@/content/profile";
import type { FieldNote, Mission } from "@/content/types";
import type { Venture } from "@/content/venture";
import type { Piece } from "@/content/writing";
import type { Metadata } from "next";
import { siteUrl } from "./site";
import { plainBody } from "./bodyText";
import { contentKeywords, domainKeywords, skillKeywords } from "./keywords";

/*
 * Structured data, in one place.
 *
 * Search engines read JSON-LD for entity understanding — who this person is,
 * what this page is a report of, how the site is organised. Every builder
 * here draws only on PROFILE-sourced content, so the schema never claims
 * more than the page does.
 */

export const personId = `${siteUrl}/#person`;
export const siteId = `${siteUrl}/#website`;

export function personJsonLd() {
  return {
    "@context": "https://schema.org",
    "@type": "Person",
    "@id": personId,
    name: profile.name,
    /*
     * Name search (2026-09-24). Ali asked for every possible form of the
     * name in the meta. The honest split, so nobody re-litigates it later:
     *
     * - The <meta name="keywords"> tag is IGNORED by Google (since 2009)
     *   and carries almost no weight in Bing. It is kept because it costs
     *   nothing and a few smaller engines and internal site searches read
     *   it, not because it ranks anything.
     * - What actually makes a person findable by name is the entity: a
     *   Person node with every alternate form of the name, tied to the
     *   profiles that corroborate it via sameAs. That is what search
     *   engines reconcile into "this is one human" - and it is the one
     *   query class a personal site can genuinely own.
     * - A bare "ali" is not winnable. It is one of the most common given
     *   names on earth and the results are Muhammad Ali and AliExpress.
     *   Chasing it would mean stuffing a term the page cannot support,
     *   which is what engines score as spam. The winnable set is every
     *   query with a second token in it, and that is what is listed here.
     */
    alternateName: [
      "Ali Kazmi",
      "Ali Azam",
      "Azam Kazmi",
      "A. A. Kazmi",
      "Ali A. Kazmi",
      "aliazamkazmi",
      "aliazam1291",
    ],
    givenName: "Ali",
    additionalName: "Azam",
    familyName: "Kazmi",
    url: siteUrl,
    image: `${siteUrl}/images/ali.jpg`,
    jobTitle: profile.currentRole,
    description:
      "Product manager in New Delhi: Associate Project Owner since July 2026, doing product work since March 2025, owning three live products as their associate product manager; founder and CPO of DumbMoney. Seeking Associate Product Manager and Product Manager roles.",
    worksFor: {
      "@type": "Organization",
      name: "MapMyIndia",
    },
    address: {
      "@type": "PostalAddress",
      addressLocality: "New Delhi",
      addressCountry: "IN",
    },
    email: `mailto:${profile.email}`,
    knowsAbout: ["Product management", "Technical product management", "UX strategy", "Frontend engineering", "AI product management", "Generative AI", "AI-assisted prototyping", "PRD writing", "Evaluation of LLM features", ...aiTools, ...domainKeywords, ...skillKeywords],
    knowsLanguage: ["en", "hi"],
    hasOccupation: [
      {
        "@type": "Occupation",
        name: "Associate Project Owner",
        occupationLocation: { "@type": "City", name: "New Delhi" },
        skills: "PRD writing, user story mapping, roadmapping, prioritisation, sprint planning, stakeholder management, UX research, React, Next.js, Angular, TypeScript",
      },
      { "@type": "Occupation", name: "Chief Product Officer", occupationLocation: { "@type": "Country", name: "India" } },
    ],
    affiliation: [
      { "@type": "Organization", name: "DumbMoney", url: "https://www.dumbmoney.in/" },
      { "@type": "Organization", "@id": `${siteUrl}/smaak#studio`, name: "Smaak.ux", url: `${siteUrl}/smaak` },
    ],
    alumniOf: { "@type": "CollegeOrUniversity", name: "SRM Institute of Science and Technology" },
    nationality: "IN",
    sameAs: links.filter((l) => !("work" in l && l.work)).map((l) => l.href),
  };
}

export function websiteJsonLd() {
  return {
    "@context": "https://schema.org",
    "@type": "WebSite",
    "@id": siteId,
    url: siteUrl,
    name: `${profile.name} — Product Manager Portfolio`,
    description: "Product management portfolio of Ali Azam Kazmi: products owned, designed, built and shipped, with case studies.",
    keywords: [...domainKeywords, ...contentKeywords].join(", "),
    inLanguage: "en",
    author: { "@id": personId },
    publisher: { "@id": personId },
  };
}

export function breadcrumbJsonLd(items: { name: string; path: string }[]) {
  return {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    itemListElement: items.map((it, i) => ({
      "@type": "ListItem",
      position: i + 1,
      name: it.name,
      item: `${siteUrl}${it.path}`,
    })),
  };
}

export function missionJsonLd(mission: Mission) {
  return {
    "@context": "https://schema.org",
    // An Article (a CreativeWork subtype): the page is a written case study,
    // and its og:type was already "article" (Ahrefs, 2026-12-11).
    "@type": "Article",
    "@id": `${siteUrl}/missions/${mission.slug}`,
    url: `${siteUrl}/missions/${mission.slug}`,
    name: mission.title,
    headline: `${mission.title} — Case Study`,
    genre: "Product case study",
    description: mission.seo?.description ?? mission.premise,
    image: `${siteUrl}${shareImage(mission.cover) ?? shareCard("missions", mission.slug)}`,
    author: { "@id": personId },
    creator: { "@id": personId },
    sourceOrganization: { "@type": "Organization", name: mission.org },
    keywords: [...(mission.seo?.keywords ?? []), mission.org, ...mission.stack].join(", "),
    sameAs: mission.behance ? [mission.behance] : undefined,
    dateModified: mission.updated,
    inLanguage: "en",
    isPartOf: { "@id": siteId },
  };
}

/** The venture: an Organization with Ali as founder, and the page as its report. */
export function ventureJsonLd(v: Venture) {
  return {
    "@context": "https://schema.org",
    "@type": "Organization",
    "@id": `${siteUrl}/dumbmoney#org`,
    name: v.title,
    url: v.url,
    description: v.premise,
    image: `${siteUrl}${v.cover}`,
    // Its own mark, from its own site: an Organization without a logo was the
    // one incomplete item in the Ahrefs audit (2026-12-13).
    logo: `${v.url.replace("https://", "https://www.")}/logo.png`,
    founder: [{ "@id": personId }, { "@type": "Person", name: v.cofounder.name }],
    areaServed: { "@type": "Country", name: "India" },
    subjectOf: {
      "@type": "WebPage",
      "@id": `${siteUrl}/dumbmoney`,
      url: `${siteUrl}/dumbmoney`,
      name: `${v.title} — ${v.role}`,
      isPartOf: { "@id": siteId },
      author: { "@id": personId },
    },
  };
}

/** A piece written and hosted here (/writing/<slug>). */
export function pieceJsonLd(p: Piece) {
  return {
    "@context": "https://schema.org",
    "@type": "Article",
    "@id": `${siteUrl}/writing/${p.slug}`,
    url: `${siteUrl}/writing/${p.slug}`,
    headline: p.title,
    description: p.description ?? p.line,
    image: `${siteUrl}${shareImage(p.cover) ?? shareCard("writing", p.slug!)}`,
    author: { "@id": personId },
    publisher: { "@id": personId },
    datePublished: p.date,
    dateModified: p.updated ?? p.date,
    articleSection: p.kind,
    keywords: p.keywords?.join(", "),
    inLanguage: "en",
    isPartOf: { "@id": siteId },
    // Was `split(/s+/)` — the letter s, not whitespace — so every piece's
    // structured data carried a nonsense word count (fixed 2026-10-01).
    wordCount: plainBody(p.body ?? []).split(/\s+/).filter(Boolean).length,
  };
}

export function noteJsonLd(note: FieldNote) {
  return {
    "@context": "https://schema.org",
    "@type": "Article",
    "@id": `${siteUrl}/field-notes/${note.slug}`,
    url: `${siteUrl}/field-notes/${note.slug}`,
    headline: note.title,
    description: note.premise,
    image: note.cover ? `${siteUrl}${shareImage(note.cover)}` : undefined,
    author: { "@id": personId },
    publisher: { "@id": personId },
    datePublished: note.published,
    articleSection: note.kind === "case-study" ? "Product case study" : "Note",
    keywords: note.keywords?.join(", "),
    inLanguage: "en",
    isPartOf: { "@id": siteId },
    // Wordcount helps the crawler weigh it as a real article, not a stub.
    // Counted on plainBody, as pieces are: "##" markers are not words.
    wordCount: plainBody(note.body).split(/\s+/).filter(Boolean).length,
  };
}

/**
 * A meta description that fits the snippet. Google shows ~155 characters
 * and cuts the rest mid-word; every generated description here ran 180-310
 * (2026-09-20 audit). Clips at a word boundary and closes the sentence.
 */
export function clipDescription(text: string, max = 155) {
  const t = text.replace(/\s+/g, " ").trim();
  if (t.length <= max) return t;
  const cut = t.slice(0, max - 1);
  const at = Math.max(cut.lastIndexOf(". "), cut.lastIndexOf(", "), cut.lastIndexOf(" "));
  const head = cut.slice(0, at > 60 ? at : max - 1).replace(/[,;:\s]+$/, "");
  return /[.!?]$/.test(head) ? head : head + "…";
}

/**
 * A page title that carries the name when it fits and drops it whole when
 * it does not (2026-10-24). Clipping "<title> — Ali Azam Kazmi" at 62 gave
 * "How to write a PRD for a feature that can be wrong — Ali Azam…": the one
 * title written to answer a real search, ending in half a name.
 */
export function namedTitle(title: string, max = 62) {
  const full = `${title} — ${profile.name}`;
  return full.length <= max ? full : clipDescription(title, max);
}

/**
 * A description from a piece's own one-liner plus an optional tail, without
 * stopping mid-thought (2026-12-16: fifteen article snippets ended in "…").
 * In order: line and tail if both fit, the line alone, as many whole
 * sentences as fit, and only then a word-boundary clip.
 */
export function describe(line: string, tail = "", max = 155) {
  const t = line.replace(/\s+/g, " ").trim();
  const full = `${t} ${tail}`.trim();
  if (full.length <= max) return full;
  if (t.length <= max) return t;
  let kept = "";
  for (const sentence of t.match(/[^.!?]+[.!?]+(?=\s|$)/g) ?? []) {
    const next = `${kept} ${sentence.trim()}`.trim();
    if (next.length > max) break;
    kept = next;
  }
  // Under 70 characters is too thin a snippet (tests/e2e/crawl.spec.ts):
  // the tail may bring a short sentence up to length.
  if (kept && `${kept} ${tail}`.trim().length <= max) kept = `${kept} ${tail}`.trim();
  return kept.length >= 70 ? kept : clipDescription(t, max);
}

/**
 * A teardown's title with the words people search for it by. "Uber Driver
 * Retention" is a topic; "… : Product Case Study" is the query.
 */
export function caseStudyTitle(title: string, max = 62) {
  const full = `${title}: Product Case Study`;
  return full.length <= max ? namedTitle(full, max) : namedTitle(title, max);
}

/** A cover as link previews want it: a 1200 x 630 JPEG, shot with it by tools/covers3d.mjs. */
export const shareImage = (cover?: string) => cover?.replace(/^\/posters\/(.+)\.webp$/, "/share/$1.jpg");

/** The share card for an entry with no cover of its own (app/og/[kind]/[slug]). */
export const shareCard = (kind: "writing" | "missions", slug: string) => `/og/${kind}/${slug}`;

/** Renders one or more JSON-LD graphs as a script tag's text. */

/*
 * FAQPage (2026-09-24). Note what this is NOT for: Google deprecated FAQ
 * rich results on 7 May 2026, so this wins no dropdown in the results list
 * and Search Console stopped reporting them in June. It stays because the
 * markup is still valid, still crawled by Bingbot and by the retrieval
 * crawlers behind answer engines, and those ground their summaries on
 * structured question-and-answer content. The content does the work; the
 * schema only makes it unambiguous.
 */
export function faqJsonLd(items: { q: string; a: string[] }[]) {
  return {
    "@context": "https://schema.org",
    "@type": "FAQPage",
    mainEntity: items.map((it) => ({
      "@type": "Question",
      name: it.q,
      acceptedAnswer: { "@type": "Answer", text: it.a.join(" ") },
    })),
    about: { "@id": personId },
  };
}

/** The projects the home page shows, in its order, for search engines. */
export function workListJsonLd(items: { name: string; href: string; problem: string; value: string; label: string }[]) {
  return {
    "@context": "https://schema.org",
    "@type": "ItemList",
    "@id": `${siteUrl}/#work`,
    name: "Projects sorted by Ali Azam Kazmi",
    numberOfItems: items.length,
    itemListElement: items.map((it, i) => ({
      "@type": "ListItem",
      position: i + 1,
      url: `${siteUrl}${it.href}`,
      name: it.name.split(",")[0],
      description: `${it.problem}. Result: ${it.value} ${it.label}.`,
    })),
  };
}

export function jsonLd(...graphs: object[]) {
  // Written into a <script> with dangerouslySetInnerHTML, so a "</script>"
  // in any string would end the block. < is the same character to a
  // JSON parser and nothing at all to the HTML tokenizer.
  return JSON.stringify(graphs.length === 1 ? graphs[0] : graphs).replace(/</g, "\\u003c");
}

/**
 * Gives a page its own Open Graph block, built from its own metadata.
 * A route without one inherits the layout's, whose og:url is the home page,
 * so eight pages told sharers (and Ahrefs, 2026-12-11 audit) that they were
 * the front door while their canonical said otherwise. The site card is
 * named explicitly: a route that sets openGraph does not inherit the root
 * opengraph-image.
 */
export function withOpenGraph(meta: Metadata): Metadata {
  const path = String(meta.alternates?.canonical ?? "/");
  const t = meta.title;
  const title =
    typeof t === "string"
      ? `${t} — ${profile.name}`
      : t && "absolute" in t
        ? t.absolute
        : t && "default" in t
          ? t.default
          : profile.name;
  return {
    ...meta,
    openGraph: {
      type: "website",
      siteName: profile.name,
      locale: "en_IN",
      title,
      description: meta.description ?? undefined,
      url: path,
      images: [{ url: "/opengraph-image", width: 1200, height: 630, alt: profile.name }],
    },
  };
}

/**
 * A free tool on /tools (2026-12-30): a web app that runs in the browser and
 * costs nothing. Price 0 is a fact about the page, not a claim about reach.
 */
export function toolJsonLd(t: { name: string; description: string; path: string; category: string }) {
  return {
    "@context": "https://schema.org",
    "@type": "SoftwareApplication",
    name: t.name,
    description: t.description,
    url: `${siteUrl}${t.path}`,
    applicationCategory: t.category,
    operatingSystem: "Any (runs in a web browser)",
    isAccessibleForFree: true,
    offers: { "@type": "Offer", price: "0", priceCurrency: "INR" },
    author: { "@id": personId },
  };
}

