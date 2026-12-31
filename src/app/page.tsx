import type { Metadata } from "next";
import Link from "next/link";
import Figure from "@/components/Figure";
import ProblemBoard from "@/components/ProblemBoard";
import { ButtonLink, ui } from "@/components/ui";
import { designPicks, method, moreProblems, problems, writingPicks } from "@/content/problems";
import { education, links, lookingFor, profile } from "@/content/profile";
import { studioPieces } from "@/content/studio";
import { allKeywords } from "@/lib/keywords";
import styles from "./home.module.scss";

export const metadata: Metadata = {
  title: { absolute: `${profile.name} — Product Manager Portfolio · New Delhi` },
  description:
    "Product manager who designs and builds: 4× collections and 80% less manual work on self-serve billing. Founder of DumbMoney. Open to APM and PM roles.",
  keywords: allKeywords,
  alternates: { canonical: "/" },
};

const work = [
  { when: "Sep 2024 to now", org: "MapMyIndia", what: "Associate Project Owner since July 2026. Joined as a software developer and took on product work from March 2025." },
  { when: "Now", org: "DumbMoney", what: "Founder and Chief Product Officer, with co-founder Akshat Somani." },
  { when: "2023 to now", org: "Smaak.ux", what: "Founder and product designer. My freelance studio, 10+ clients." },
  { when: "2023", org: "Wise Work and Datamatics", what: "Full-stack intern, then research and development intern." },
  { when: "2020 to 2024", org: education.school, what: `${education.degree}, ${education.detail}.` },
];

const design = designPicks.map((slug) => studioPieces.find((p) => p.slug === slug)!);
const linkedin = links.find((l) => l.label === "LinkedIn")!.href;

/*
 * One idea, top to bottom: give me a problem, I'll figure out what to do
 * next. The first screen is that idea working; every section after it answers
 * the next question a hiring manager asks, and links to the full version.
 */
export default function Home() {
  return (
    <>
      <div className={styles.top}>
        <div className={styles.hero}>
          <h1 className={styles.title}>Give me a problem. I’ll figure out what to do next.</h1>
          <div>
            <p className={styles.who}>
              I’m Ali, a product owner in New Delhi. I work out what to build, design it, and see it through to launch. I’m looking for {lookingFor}.
            </p>
            <div className={ui.buttonRow}>
              <ButtonLink href="/Ali_Azam_Kazmi_.pdf" external primary>
                Résumé (PDF)
              </ButtonLink>
              <ButtonLink href={profile.calendly} external>
                Book a call
              </ButtonLink>
            </div>
          </div>
        </div>
        <ProblemBoard items={problems} />
      </div>

      <section className={ui.section} id="work" data-section="Work">
        <h2 className={styles.h2}>More problems, and what changed</h2>
        <ul className={styles.rows}>
          {moreProblems.map((p) => (
            <li key={p.problem} className={styles.row}>
              <h3>{p.problem}</h3>
              <p>{p.did}</p>
              <strong>{p.change}</strong>
            </li>
          ))}
        </ul>
        <Link href="/missions" className={styles.more}>
          All projects <span aria-hidden="true">→</span>
        </Link>
      </section>

      <section className={styles.method} id="method" data-section="Method">
        <h2 className={styles.h2}>How I work through one</h2>
        <ol className={styles.rows}>
          {method.map((m) => (
            <li key={m.step} className={styles.row}>
              <h3>{m.step}</h3>
              <p>{m.how}</p>
              <span>{m.example}</span>
            </li>
          ))}
        </ol>
        <Link href="/decisions" className={styles.more}>
          Seven decisions, and what each one was based on <span aria-hidden="true">→</span>
        </Link>
      </section>

      <section className={ui.section} id="design" data-section="Design">
        <h2 className={styles.h2}>Design work</h2>
        <ul className={styles.pictures}>
          {design.map((p) => (
            <li key={p.slug}>
              <Figure src={p.cover} alt={`${p.title}: ${p.brief}`} />
              <h3>{p.title}</h3>
              <p>
                {p.brief} {p.status === "client" ? "Client work." : "Independent project."}
              </p>
            </li>
          ))}
        </ul>
        <Link href="/studio" className={styles.more}>
          All design work <span aria-hidden="true">→</span>
        </Link>
      </section>

      <section className={ui.section} id="experience" data-section="Experience">
        <h2 className={styles.h2}>Where I’ve worked</h2>
        <ul className={styles.rows}>
          {work.map((w) => (
            <li key={w.org} className={styles.job}>
              <span>{w.when}</span>
              <div>
                <h3>{w.org}</h3>
                <p>{w.what}</p>
              </div>
            </li>
          ))}
        </ul>
        <Link href="/mission-history" className={styles.more}>
          Every role in detail <span aria-hidden="true">→</span>
        </Link>
      </section>

      <section className={ui.section} id="writing" data-section="Writing">
        <h2 className={styles.h2}>Things I’ve written</h2>
        <ul className={styles.links}>
          {writingPicks.map((w) => (
            <li key={w.href}>
              <Link href={w.href}>{w.title}</Link>
            </li>
          ))}
        </ul>
        <Link href="/writing" className={styles.more}>
          All writing <span aria-hidden="true">→</span>
        </Link>
      </section>

      <section className={styles.contact} id="contact" data-section="Contact">
        <h2 className={styles.h2}>Got a problem that needs an owner?</h2>
        <p className={styles.email}>{profile.email}</p>
        <div className={ui.buttonRow}>
          <ButtonLink href={`mailto:${profile.email}`} external primary>
            Email me
          </ButtonLink>
          <ButtonLink href={profile.calendly} external>
            Book a call
          </ButtonLink>
          <ButtonLink href={linkedin} external>
            LinkedIn
          </ButtonLink>
        </div>
      </section>
    </>
  );
}
