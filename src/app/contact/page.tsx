import { withOpenGraph } from "@/lib/seo";
import Crumbs from "@/components/Crumbs";
import type { Metadata } from "next";
import { ButtonLink, NextStep, PageHeader, Section, SectionHead } from "@/components/ui";
import CopyLink from "@/components/CopyLink";
import { links, lookingFor, openTo, profile } from "@/content/profile";
import styles from "./contact.module.scss";
import ContactForm from "@/components/ContactForm";

export const metadata: Metadata = withOpenGraph({
  title: { absolute: "Contact Ali Azam Kazmi — APM and PM roles, New Delhi" },
  description: "Contact Ali Azam Kazmi about product manager or technical PM roles, or a design or website project with his studio Smaak.ux: email, a form or a booked call.",
  alternates: { canonical: "/contact" },
});

export default function ContactPage() {
  return (
    <>
      <Crumbs name="Contact" path="/contact" />
      <PageHeader sky="orbit" scene="design" ali
        title="Contact"
        lede={`I’m looking for ${lookingFor}. I also take on design and website projects.`}
        actions={
          <>
            <ButtonLink href={`mailto:${profile.email}`} external primary>
              Email me
            </ButtonLink>
            <ButtonLink href={profile.calendly} external>
              Book a call
            </ButtonLink>
            <ButtonLink href="/Ali_Azam_Kazmi_.pdf" external>
              Résumé (PDF)
            </ButtonLink>
          </>
        }
      />
      <Section id="message" data-section="Message">
        <SectionHead title="Send a message" />
        <div className={styles.layout}>
          <ContactForm />
          <dl className={styles.details}>
            <div>
              <dt>Email</dt>
              <dd>
                <CopyLink href={`mailto:${profile.email}`} value={profile.email} label="email address" compact />
              </dd>
            </div>
            <div>
              <dt>Book a call</dt>
              <dd>
                <CopyLink href={profile.calendly} value={profile.calendly} display={profile.calendly.replace("https://", "")} label="booking link" external compact />
              </dd>
            </div>
            <div>
              <dt>Location</dt>
              <dd>{openTo}</dd>
            </div>
            <div>
              <dt>Elsewhere</dt>
              <dd className={styles.links}>
                {links.map((l) => (
                  <a key={l.href} href={l.href} target="_blank" rel="noreferrer noopener">
                    {l.label}
                  </a>
                ))}
              </dd>
            </div>
          </dl>
        </div>
      </Section>
      <NextStep href="/hire" title="Hiring? Here is the short version" premise="The role, the measured results and the résumé on one page." />
    </>
  );
}
