import Crumbs from "@/components/Crumbs";
import type { Metadata } from "next";
import Link from "next/link";
import { ButtonLink, NextStep, PageHeader, Row, Section, SectionHead, TagRow, ui } from "@/components/ui";
import { education, leadership, profile, skills } from "@/content/profile";
import CareerLoop from "@/components/CareerLoop";
import RecruiterManifest from "@/components/RecruiterManifest";
import Impact from "@/components/Impact";
import ClientGrid from "@/components/ClientGrid";
import References from "@/components/References";
import { identityKeywords, keywordsFor, placeKeywords, roleKeywords } from "@/lib/keywords";
import { jsonLd, personId, withOpenGraph } from "@/lib/seo";

export const metadata: Metadata = withOpenGraph({
  title: { absolute: "About Ali Azam Kazmi — Product Manager, New Delhi" },
  description:
    "Product manager who writes the PRD, then builds it. Owns three live products, founder & CPO of DumbMoney, runs Smaak.ux. Open to APM and PM roles.",
  keywords: keywordsFor(identityKeywords, roleKeywords, placeKeywords, ["about Ali Azam Kazmi", "product owner bio", "Smaak.ux founder"]),
  alternates: { canonical: "/about" },
});

export default function AboutPage() {
  return (
    <>
      <Crumbs name="About" path="/about" />
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: jsonLd({
            "@context": "https://schema.org",
            "@type": "ProfilePage",
            mainEntity: { "@id": personId },
          }),
        }}
      />
      <PageHeader sky="peaks" scene="products" ali
       
        title={`About ${profile.name}`}
        lede="I’m a product owner in New Delhi. I work out what to build, design it, and see it through to launch. I also write front-end code, which keeps me honest about what a request costs."
       
      />

      <Section>
        <p className={ui.statement}>
          I learn whatever I need to in order to build the thing I think should exist. That has meant front-end code one week and a
          requirements document the next, usually on the same product.
        </p>
        <div style={{ marginTop: "var(--space-8)" }}>
          <RecruiterManifest />
        </div>
      </Section>

      <Section>
        <div className={ui.prose}>
          <p>
            At {profile.currentOrg} I work on enterprise fleet and telematics platforms: the
            software that tells someone where two hundred thousand vehicles are, and, more
            usefully, which four of them need attention right now. My role there has been
            consistent across every project: build the frontend, own the UI and the UX, work
            across teams, and write the document that says what we are actually solving.
          </p>
          <p>
            I also run Smaak.ux, a small product and design studio, which is where I learned
            that a brand and an interface are the same argument told at different resolutions.
          </p>
        </div>
      </Section>
      <Section id="impact" data-section="Impact">
        <SectionHead title="What changed, and what I owned" />
        <Impact />
      </Section>


      <Section id="studio" data-section="Studio">
        <SectionHead
          title="My design studio, Smaak.ux"
          action={
            <ButtonLink href="/studio" primary>
              See the design work
            </ButtonLink>
          }
        />
        <ClientGrid />
      </Section>
      <Section id="loop" data-section="The loop">
        <SectionHead
          title="How the work goes"
          
        />
        <CareerLoop />
      </Section>

      <Section id="education" data-section="Education">
        <SectionHead title="Education" />
        <div className={ui.rows}>
          <Row label={education.period}>
            <div className={ui.rowBody}>
              <p>
                <strong style={{ color: "var(--text-primary)", fontWeight: 500 }}>
                  {education.degree}
                </strong>
                <br />
                {education.school} · {education.detail}
              </p>
            </div>
          </Row>
        </div>
      </Section>

      <Section id="leadership" data-section="Leadership">
        <SectionHead title="Leadership" />
        <div className={ui.rows}>
          {leadership.map((item) => (
            <Row key={item.role} label={item.period}>
              <div className={ui.rowBody}>
                <p>
                  <strong style={{ color: "var(--text-primary)", fontWeight: 500 }}>
                    {item.role}
                  </strong>{" "}
                  · {item.org}
                </p>
                <p>{item.detail}</p>
              </div>
            </Row>
          ))}
        </div>
      </Section>

      <Section id="capabilities" data-section="Capabilities">
        <SectionHead title="Skills" />
        <div className={ui.rows}>
          {skills.map((group) => (
            <Row key={group.group} label={group.group}>
              <div className={ui.rowBody}>
                <TagRow items={group.items} />
              </div>
            </Row>
          ))}
        </div>
      </Section>

      <References />

      <NextStep href="/mission-history" title="Every role in detail" premise="Dates, what each job involved, and certificates." />
    </>
  );
}
