import { withOpenGraph } from "@/lib/seo";
import type { Metadata } from "next";
import { DraftFlag, NextStep, PageHeader, Row, Section, ui } from "@/components/ui";
import { orbitSlots } from "@/content/orbit";

export const metadata: Metadata = withOpenGraph({
  title: "Interests",
  description: "What currently holds attention — reading, tools, questions being chewed on.",
  alternates: { canonical: "/orbit" },
});

// PROFILE.md: "Orbit topics / reading list / music — no verified data.
// Must come from Ali directly." Nothing is invented here. The slots now live
// in src/content/orbit.ts so the nav can gate its own link on whether this
// page has anything to say yet.
const slots = orbitSlots;

export default function OrbitPage() {
  return (
    <>
      <PageHeader
       
        title="Interests"
        lede="What I am reading, using and thinking about at the moment."
      />

      <Section>
        <div>

          <div className={ui.rows}>
            {slots.map((slot) => (
              <Row key={slot.label} label={slot.label}>
                <div className={ui.rowBody}>
                  {slot.entries.length > 0 ? (
                    slot.entries.map((entry) => <p key={entry}>{entry}</p>)
                  ) : (
                    <p>
                      <DraftFlag note={slot.note} />
                    </p>
                  )}
                </div>
              </Row>
            ))}
          </div>
        </div>
      </Section>
    <NextStep href="/contact" title="Get in touch" />
  </>
  );
}
