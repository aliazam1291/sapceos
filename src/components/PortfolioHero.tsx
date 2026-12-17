import Image from "next/image";
import type { Dossier } from "@/content/portfolio";
import { lookingFor } from "@/content/profile";
import styles from "./PortfolioHero.module.scss";

/**
 * The landing (2026-10-31). Ali: "we need a portfolio looking page related
 * to space, like my photo and masked on me, in the landing; then the next
 * page continues what we have."
 *
 * A portfolio's first screen, in the site's world: Ali cut out of his studio
 * headshot (tools/cutout-portrait.py) standing in front of a planet's lit
 * limb, his skills on an orbit around him — each with the number of
 * projects that used it — and, beside him, who he is, how much work there
 * is, the skills, the degree and the ways in. The galaxy flight starts
 * right under it, unchanged. Then, the same day: "a 3D animated space
 * version of me, futuristic, with mask", and "I don't like my image — a 3D
 * animated image, downloading skills": the photo is never shown. A hologram
 * built from it (HoloFigure) materialises from a rising scan while the
 * skills install into the orbit one by one; a baked still of the same
 * hologram is the first paint and the fallback.
 *
 * Server-rendered: the h1, every number and every link are in the HTML
 * from the first byte (the page's LCP is here, so nothing waits on
 * JavaScript; the orbit and the count-ups are the only client parts). The
 * numbers come from content/portfolio.ts, counted from the projects.
 */

export default function PortfolioHero({ data }: { data: Dossier }) {
  const { proof } = data;

  /*
   * 2026-12-16 (Ali: "the ux is too complicated and there is no proper
   * flow"): the first screen says who he is, what he wants and gives two
   * ways forward. The stat boxes, the skill orbit, the hover reveal, the
   * hologram and the extra links are gone; the case studies come next.
   */
  return (
    <section id="portfolio" data-section="Intro" className={styles.hero} aria-labelledby="portfolio-name">
      <div className={styles.copy}>
        <p className={styles.kicker}>
          <span className={styles.dot} aria-hidden="true" />
          Product manager
        </p>
        <h1 id="portfolio-name" className={styles.name}>
          {data.name}
        </h1>
        <p className={styles.role}>
          {data.role}{proof ? <> · products used by {proof.value} people</> : null} · {data.location}
        </p>
        <p className={styles.pitch}>Give me a problem. I&rsquo;ll figure out what to do next.</p>
        <p className={styles.meta}>
          <span>Open to {lookingFor}</span>
        </p>

        <div className={styles.actions}>
          <a href="#case-studies" className={styles.primary}>
            See case studies <span aria-hidden="true">↓</span>
          </a>
          <a href="/Ali_Azam_Kazmi_.pdf" target="_blank" rel="noreferrer noopener" className={styles.action}>
            Résumé (PDF) <span aria-hidden="true">↗</span>
          </a>
        </div>
      </div>

      <div className={styles.stage}>
        <span className={styles.halo} aria-hidden="true" />
        <span className={styles.planet} aria-hidden="true" />
        <div className={styles.figure}>
          <Image
            src="/images/ali-masked.webp"
            alt={`${data.name} as a 3D astronaut, his face behind a black helmet`}
            width={1199}
            height={1312}
            priority
            fetchPriority="high"
            sizes="(max-width: 768px) 260px, (max-width: 1440px) 36vw, 520px"
            className={styles.still}
          />
        </div>
      </div>
    </section>
  );
}
