import type { Metadata } from "next";
import Decisions from "@/components/Decisions";
import { NextStep, PageHeader, Section, ui } from "@/components/ui";
import { decisions } from "@/content/decisions";
import { breadcrumbJsonLd, jsonLd, withOpenGraph } from "@/lib/seo";

export const metadata: Metadata = withOpenGraph({
  title: { absolute: "Product Principles — How I Decide · Ali Azam Kazmi" },
  description:
    "Seven product management principles Ali Azam Kazmi used on shipped work — states before screens, PRDs early, manual processes replaced — each with evidence.",
  alternates: { canonical: "/decisions" },
});

/**
 * The flight rules — how the operator decides. A page of judgement, not
 * screens: one beacon per rule, each with the fact it came from. The
 * case studies show other products; this is the thinking on his own.
 */
export default function DecisionsPage() {
  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: jsonLd(
            breadcrumbJsonLd([
              { name: "Home", path: "/" },
              { name: "How I decide", path: "/decisions" },
            ]),
          ),
        }}
      />
      <PageHeader sky="ridge" scene="cases"
       
        title="How I decide"
        lede="Seven decisions from real work, and the fact each one was based on."
      />
      <Section>
        <Decisions items={decisions} />
      </Section>
      <NextStep
        href="/missions"
        title="The projects behind these"
        premise="Every project, with what was decided, built and carried with the team on each."
      />
    </>
  );
}
