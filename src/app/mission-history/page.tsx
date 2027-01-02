import { withOpenGraph } from "@/lib/seo";
import Crumbs from "@/components/Crumbs";
import type { Metadata } from "next";
import Link from "next/link";
import CertificateGrid from "@/components/CertificateGrid";
import { ButtonLink, NextStep, PageHeader, Row, Section, SectionHead, ui } from "@/components/ui";
import { achievements, certifications, education, experience } from "@/content/profile";

export const metadata: Metadata = withOpenGraph({
  // Was "Resume — Product Manager": a title he does not hold (PROFILE.md).
  title: { absolute: "Résumé & Experience · Ali Azam Kazmi, Product Manager" },
  description:
    "Experience: product manager since 2025, DumbMoney (Founder & CPO), Smaak.ux, Wise Work, Datamatics. B.Tech CSE, SRM. Aha! TPM, Google UX, AWS certified.",
  alternates: { canonical: "/mission-history" },
});

export default function ExperiencePage() {
  return (
    <>
      <Crumbs name="Experience" path="/mission-history" />
      <PageHeader sky="peaks" scene="products"
        title="Experience"
        lede="Every role in order, with dates and what each one involved."
        actions={
          <ButtonLink href="/Ali_Azam_Kazmi_.pdf" external primary>
            Résumé (PDF)
          </ButtonLink>
        }
      />
      <Section id="experience" data-section="Experience">
        <SectionHead title="Where I’ve worked" />
        {experience.map((job) => (
          <article key={`${job.org}-${job.period}`} className={ui.timelineItem}>
            <p className={ui.timelinePeriod}>
              {job.period}
              <br />
              {job.place}
            </p>
            <div>
              <h3 className={ui.timelineRole}>{job.role}</h3>
              <p>{"href" in job && job.href ? <Link href={job.href}>{job.org}</Link> : job.org}</p>
              {job.points.length ? (
                <ul className={ui.timelinePoints}>
                  {job.points.map((point) => (
                    <li key={point}>{point}</li>
                  ))}
                </ul>
              ) : null}
            </div>
          </article>
        ))}
      </Section>
      <Section id="education" data-section="Education">
        <SectionHead title="Education" />
        <Row label={education.period}>
          <div className={ui.rowBody}>
            <p>
              <strong>{education.degree}</strong>
              <br />
              {education.school} · {education.detail}
            </p>
          </div>
        </Row>
      </Section>
      <Section id="achievements" data-section="Achievements">
        <SectionHead title="Achievements" />
        <ul className={ui.timelinePoints}>
          {achievements.map((item) => (
            <li key={item}>{item}</li>
          ))}
        </ul>
      </Section>
      <Section id="certifications" data-section="Certifications">
        <SectionHead title="Certifications" />
        <CertificateGrid items={certifications} />
      </Section>
      <NextStep href="/contact" title="Get in touch" premise="About a product role, a project, or something you read here." />
    </>
  );
}
