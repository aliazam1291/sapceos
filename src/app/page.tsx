import { Activity } from "react";
import type { Metadata } from "next";
import MagneticButton from "@/components/MagneticButton";
import MissionFlight from "@/components/MissionFlight";
import PortfolioHero from "@/components/PortfolioHero";
import CaseStudies from "@/components/CaseStudies";
import Toolkit from "@/components/Toolkit";
import Building from "@/components/Building";
import LogLeg from "@/components/LogLeg";
import StudioLeg from "@/components/StudioLeg";
import DroneBay from "@/components/DroneBay";
import Singularity from "@/components/Singularity";
import Visitor from "@/components/Visitor";
import Landing from "@/components/Landing";
import { ui } from "@/components/ui";
import { dossier } from "@/content/portfolio";
import { profile } from "@/content/profile";
import { featuredMissions } from "@/content/missions";
import { fieldNotes } from "@/content/field-notes";
import { results } from "@/content/results";
import { allKeywords } from "@/lib/keywords";

export const metadata: Metadata = {
  // Title and description match the H1 (profile.title, one line everywhere)
  // and lead with what was built — the external SEO audit's one fair point
  // (2026-09-20). This page's metadata overrides the layout's, so it is set
  // here too.
  // The title carries what a recruiter types (product manager portfolio,
  // New Delhi); the H1 carries who he is; the description proves the first
  // with the second (2026-09-21 meta strategy).
  // 2026-12-14 ("we need more reach"): the title leads with what a
  // recruiter searches for, then the proof; the description names the role
  // he wants and Mappls Shop's measured results.
  // 2026-12-16 (Ali: no maps, mapping companies or logistics in site copy):
  // the title and description name the work, not the employer or product.
  title: { absolute: `${profile.name} — Product Manager Portfolio · New Delhi` },
  description:
    "Product manager who designs and builds: 4× collections and 80% less manual work on self-serve billing. Founder of DumbMoney. Open to APM and PM roles.",
  keywords: allKeywords,
  alternates: { canonical: "/" },
};

/*
 * The front door (2026-12-17). Ali, on the simpler page: "where did the
 * galaxy go? It was really cool ... can we keep it?", then "Intouch and
 * Mappls and Indane Yatra Mitra ... should come first", then "the galaxy
 * work ... writings, case studies, everything ... Bring them back."
 *
 * So the clear order stays at the top and the space comes back after it:
 *
 *   Intro         who he is, what he wants, the ways forward  PortfolioHero
 *   Case studies  Intouch, Mappls Shop, Indane Yatra Mitra    CaseStudies
 *   Work          the galaxy flight, world to world           MissionFlight
 *   Results       the measured numbers round the black hole   Singularity
 *   Experience    the roles on a route                        LogLeg
 *   Toolkit       what he builds with, what he is building    Toolkit, Building
 *   Design        the work in the dome                        StudioLeg
 *   Writing       case studies carried in by drone            DroneBay
 *   Contact       the ship lands; the way out is on the pad   Landing
 *
 * Each section carries `data-section`, so the right-edge rail follows it.
 *
 * `Activity` around each section below the first splits hydration: React
 * wakes them one at a time instead of the whole page in one task, which on a
 * phone froze the first screen for most of a second (2026-12-22). Not
 * `Suspense`: that streams the sections after the footer in hidden blocks, so
 * a reader without JavaScript got no page and the footer's scene loaded at once.
 */
export default function Home() {
  return (
    <>
      <PortfolioHero data={dossier()} />
      <Activity>
        <CaseStudies />
      </Activity>

      {/* Work: the galaxy pins, and scrolling flies you from world to world. */}
      <Activity>
        <MissionFlight missions={featuredMissions} />
      </Activity>

      {/* Results: the measured numbers orbit the black hole. */}
      <Activity>
        <Singularity
          label="Results"
          title="Measured results"
          lede="Numbers measured on products I shipped. The bigger the number, the bigger its orbit."
          more={{ href: "/about#impact", label: "All results" }}
          masses={results
            .filter((r) => r.kind === "scale")
            .slice(0, 5)
            .map((r) => ({
              label: r.label,
              value: r.value,
              weight: Math.log10(r.magnitude) / Math.log10(600000),
            }))}
        />
      </Activity>

      <Activity>
        <LogLeg />
      </Activity>
      <Activity>
        <Toolkit />
      </Activity>
      <Activity>
        <Building />
      </Activity>

      {/* Design: the work, hung in the dome. */}
      <Activity>
        <StudioLeg />
      </Activity>

      {/* Writing: how he thinks, carried in; the essays one link away. */}
      <Activity>
        <DroneBay notes={fieldNotes.slice(0, 3)} />
      </Activity>

      {/* Contact: the ship lands, and the door out is on the pad. */}
      <Activity>
        <Landing label="Contact" section="Contact" statement="I learn whatever I need to build the thing I think should exist.">
          <div className={ui.buttonRow}>
            <Visitor>
              <MagneticButton href="/contact" primary>
                Get in touch
              </MagneticButton>
            </Visitor>
            <MagneticButton href="/Ali_Azam_Kazmi_.pdf" external>
              Résumé (PDF)
            </MagneticButton>
            <MagneticButton href="/mission-history">Experience</MagneticButton>
          </div>
        </Landing>
      </Activity>
    </>
  );
}
