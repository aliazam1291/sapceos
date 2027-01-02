import { withOpenGraph } from "@/lib/seo";
import Crumbs from "@/components/Crumbs";
import type { Metadata } from "next";
import Figure from "@/components/Figure";
import { NextStep, PageHeader, Section, Status, TagRow, ui } from "@/components/ui";
import { labEntries } from "@/content/lab";
import { identityKeywords, keywordsFor, skillKeywords } from "@/lib/keywords";

export const metadata: Metadata = withOpenGraph({
  title: "Lab — Experiments & Open Source",
  description: "Independent builds by Ali Azam Kazmi: open-source D3 analytics, handwriting OCR with OpenCV and Tesseract, ultrasound detection, a carbon calculator.",
  keywords: keywordsFor(identityKeywords, skillKeywords, ["open source projects", "OCR pipeline", "medical imaging deep learning", "carbon footprint calculator", "D3 dashboards"]),
  alternates: { canonical: "/lab" },
});

export default function LabPage() {
  return (
    <>
      <Crumbs name="Lab" path="/lab" />
      <PageHeader sky="moon" scene="design"
       
        title="Experiments"
        lede="Things I built to find out whether they would work. No client and no deadline."
       
      />

      <Section>
        <div className={ui.projectorGrid}>
          {labEntries.map((entry) => (
            <article key={entry.title} className={ui.projectorCell}>
              <div className={ui.cardTop}>
                <Status idle={entry.status !== "live"}>{entry.status.replace("-", " ")}</Status>
              </div>

              <Figure src={entry.cover} alt="" />

              <h2 className={ui.cardTitle}>{entry.title}</h2>
              <p className={ui.cardPremise}>{entry.premise}</p>
              <TagRow items={entry.stack} />
            </article>
          ))}
        </div>
      </Section>
    <NextStep href="/missions" title="The products people use" premise="The experiments answered a question. These had to survive contact with users." />
  </>
  );
}
