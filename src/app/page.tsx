import type { Metadata } from "next";
import PortfolioHero from "@/components/PortfolioHero";
import CaseStudies from "@/components/CaseStudies";
import ResultsRow from "@/components/ResultsRow";
import LogLeg from "@/components/LogLeg";
import Toolkit from "@/components/Toolkit";
import ContactBand from "@/components/ContactBand";
import { dossier } from "@/content/portfolio";
import { profile } from "@/content/profile";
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
    "Product manager who designs and builds: products used by 6,500+ people, including self-serve billing with 4× collections and 80% less manual work. Founder of DumbMoney. Open to APM and PM roles.",
  keywords: allKeywords,
  alternates: { canonical: "/" },
};

/*
 * The front door, as one flow a recruiter reads in seconds (2026-12-16).
 * Ali: "i think the ux is too complicated and there is no proper flow",
 * then "Build it" to this order:
 *
 *   Intro         who he is, what he wants, two ways forward   PortfolioHero
 *   Case studies  three projects: problem, his part, results    CaseStudies
 *   Results       four measured numbers in a row                ResultsRow
 *   Experience    the roles, most recent first                  LogLeg
 *   Skills        the five tools he builds with                 Toolkit
 *   Contact       one main action, the email, the résumé        ContactBand
 *
 * Off the home page, not deleted: the galaxy flight (/galaxy and every
 * project on /missions), the black hole (/about#impact), the design dome
 * (/studio), the drone case studies (/field-notes) and "what I'm building"
 * (/dumbmoney). Each section carries `data-section`, so the right-edge
 * rail counts six and follows the page.
 */
export default function Home() {
  return (
    <>
      <PortfolioHero data={dossier()} />
      <CaseStudies />
      <ResultsRow />
      <LogLeg />
      <Toolkit />
      <ContactBand />
    </>
  );
}
