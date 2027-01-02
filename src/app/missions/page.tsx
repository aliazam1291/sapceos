import { withOpenGraph } from "@/lib/seo";
import Crumbs from "@/components/Crumbs";
import type { Metadata } from "next";
import MissionFilter from "@/components/MissionFilter";
import RelatedWriting from "@/components/RelatedWriting";
import Link from "next/link";
import { NextStep, PageHeader, Readout, Section, SectionHead, ui } from "@/components/ui";
import { missions } from "@/content/missions";
import { results } from "@/content/results";
import { domainKeywords, identityKeywords, keywordsFor, roleKeywords, skillKeywords } from "@/lib/keywords";

export const metadata: Metadata = withOpenGraph({
  title: { absolute: "Projects — Product Case Studies · Ali Azam Kazmi" },
  description:
    `${missions.length} product case studies by Ali Azam Kazmi: the problem, the PRD, the prioritisation calls, who owned what, what shipped and what was measured.`,
  keywords: keywordsFor(identityKeywords, roleKeywords, domainKeywords, skillKeywords),
  alternates: { canonical: "/missions" },
});

export default function MissionsPage() {
  return (
    <>
      <Crumbs name="Projects" path="/missions" />
      <PageHeader sky="orbit" scene="products"
       
        title="Products I’ve worked on"
        lede="Each one is written up the same way: the problem, what I owned, what shipped, and what was measured."
       
      />

      <Section id="numbers" data-section="Numbers">
        <Readout
          label="At a glance"
          items={[
            { value: missions.length, label: "Projects" },
            { value: missions.filter((m) => m.status === "active").length, label: "In progress" },
            { value: missions.filter((m) => m.status !== "active").length, label: "Shipped" },
            ...(() => {
              const largest = results.find((r) => r.source === "Vahan Shakti");
              return largest ? [{ value: largest.magnitude, suffix: "+", label: "Users on the largest one", note: largest.source }] : [];
            })(),
          ]}
        />
      </Section>

      <Section id="index" data-section="Index">
        <SectionHead
          title="All projects"
          action={
            <Link href="/flight-data" className={ui.headLink}>
              The numbers <span aria-hidden="true">&rarr;</span>
            </Link>
          }
        />
        <MissionFilter missions={missions} />
        <RelatedWriting href="/missions" />
      </Section>
    <NextStep href="/mission-history" title="Where I’ve worked" premise="Every role, with dates and what it involved." />
  </>
  );
}
