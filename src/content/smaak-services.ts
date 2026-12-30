import type { StudioKind } from "./studio";

/*
 * One page per Smaak.ux service (2026-12-30), the second half of the
 * Uptrail playbook Ali asked for: a landing page for each thing the studio
 * sells, so a search for "logo designer" can land on logos rather than on
 * the studio's front page.
 *
 * What does NOT go here: prices, timelines, package names or results. None
 * are on file, and a service page that invents them is worse than none.
 * Each page shows the real pieces of that kind from content/studio.ts and
 * says how to start. Prices and timelines wait for Ali.
 */
export type SmaakService = {
  slug: string;
  /** Must match a StudioService name in content/studio.ts. */
  service: string;
  title: string;
  h1: string;
  description: string;
  intro: string;
  kinds: StudioKind[];
  keywords: string[];
};

export const smaakServices: SmaakService[] = [
  {
    slug: "website-design",
    service: "Websites",
    title: "Freelance Website Designer & Developer in New Delhi · Smaak.ux",
    h1: "Websites designed in Figma and built to ship.",
    description:
      "Smaak.ux designs and builds websites: UI in Figma, then code in Next.js and React. See real client sites and book a call with Ali Azam Kazmi in New Delhi.",
    intro:
      "I design the site in Figma, then build it in Next.js and React, so the thing you approve is the thing that goes live. The work below is real: client sites and web design on my Behance.",
    kinds: ["web"],
    keywords: ["freelance website designer India", "website designer New Delhi", "Next.js website developer", "Figma website design"],
  },
  {
    slug: "logo-design",
    service: "Logos",
    title: "Freelance Logo Designer in India · Smaak.ux",
    h1: "A logo that still works at 16 pixels.",
    description:
      "Smaak.ux designs logos and brand marks for startups and small businesses. See real logo work on Behance and talk to Ali Azam Kazmi about yours.",
    intro:
      "A logo has to read on a favicon, a shop sign and a T-shirt. Below are marks I have designed, for clients and for my own practice, each linked to the full project.",
    kinds: ["brand"],
    keywords: ["freelance logo designer India", "logo design for startups", "logo designer New Delhi", "brand mark design"],
  },
  {
    slug: "brand-identity",
    service: "Brand identity",
    title: "Brand Identity Design for Startups in India · Smaak.ux",
    h1: "Logo, colour, type and voice, as one system.",
    description:
      "Smaak.ux designs brand identities: logo, colour, type and voice that work together. See real brand projects and start a conversation with Ali Azam Kazmi.",
    intro:
      "A brand identity is the logo plus the rules that make everything else look like the same company. These are the identity projects on file, with what each one covered.",
    kinds: ["brand"],
    keywords: ["brand identity design India", "branding for startups", "visual identity designer", "brand identity freelancer"],
  },
  {
    slug: "brand-guidelines",
    service: "Brand guidelines",
    title: "Brand Guidelines Design — Brand Book for Startups · Smaak.ux",
    h1: "The rules that keep your brand the same everywhere.",
    description:
      "Smaak.ux writes and designs brand guidelines: how the logo, colours and type are used, so every designer and agency gets it right. See real identity work.",
    intro:
      "Brand guidelines turn a logo into something a new designer can use correctly on day one. The identity projects below each came with the rules for using them.",
    kinds: ["brand"],
    keywords: ["brand guidelines design", "brand book design", "brand style guide designer", "visual identity guidelines"],
  },
  {
    slug: "poster-design",
    service: "Posters",
    title: "Poster Design — Print and Social Posters · Smaak.ux",
    h1: "Posters for print and screen, A3 to Instagram.",
    description:
      "Smaak.ux designs posters for print and social: event posters, campaign posters and Instagram creatives. See real poster work by Ali Azam Kazmi on Behance.",
    intro:
      "Posters, print pieces and campaign creatives, for clients and for my own practice. Here is the print work on file.",
    kinds: ["print"],
    keywords: ["poster design India", "event poster designer", "Instagram poster design", "A3 poster design"],
  },
  {
    slug: "graphic-design",
    service: "Graphic design",
    title: "Freelance Graphic Designer in India — Creatives and Templates · Smaak.ux",
    h1: "Campaign creatives, templates and social posts.",
    description:
      "Smaak.ux does graphic design for brands: campaign creatives, catalogues, pitch decks and social templates. See real client work and book a call.",
    intro:
      "Most graphic design is a system of small pieces: a catalogue page, a deck slide, a post template. These are the creatives, catalogues and decks on file.",
    kinds: ["print", "deck"],
    keywords: ["freelance graphic designer India", "social media creatives design", "pitch deck designer", "catalogue design"],
  },
  {
    slug: "t-shirt-design",
    service: "T-shirt design",
    title: "T-Shirt Design — Merch and Apparel Graphics · Smaak.ux",
    h1: "Merch and apparel graphics, print-ready.",
    description:
      "Smaak.ux designs T-shirt and merch graphics, delivered print-ready. Ask Ali Azam Kazmi for samples and talk through your idea.",
    intro:
      "Apparel graphics have rules a screen does not: print methods, colour limits and how a design sits on a body. There are no samples online yet, so ask and I will send them.",
    kinds: [],
    keywords: ["T-shirt design India", "merch design", "apparel graphic designer", "custom T-shirt graphics"],
  },
  {
    slug: "web-and-app-development",
    service: "Code & software",
    title: "Freelance Web and App Developer — Next.js, React, React Native · Smaak.ux",
    h1: "Products designed and built by the same person.",
    description:
      "Smaak.ux builds web apps and products in Next.js, React, React Native, Angular and Node.js, designed first in Figma. See product UI work and the code on GitHub.",
    intro:
      "I have built products as a developer and owned them as a product manager, so the design, the code and the trade-offs come from one place. Product UI work is below; the code is on GitHub.",
    kinds: ["product"],
    keywords: ["freelance Next.js developer India", "React Native developer freelance", "web app developer New Delhi", "product designer developer"],
  },
];

export function getSmaakService(slug: string) {
  return smaakServices.find((s) => s.slug === slug);
}
