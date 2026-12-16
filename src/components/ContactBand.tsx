import Link from "next/link";
import { lookingFor, profile } from "@/content/profile";
import styles from "./ContactBand.module.scss";

/*
 * The end of the home page (2026-12-16): one main action, the email for
 * anyone who would rather write directly, and the résumé. It replaces the
 * landing pad, where the ship that followed you down the page set down.
 */
export default function ContactBand() {
  return (
    <section id="contact" data-section="Contact" className={styles.wrap} aria-labelledby="contact-title">
      <p className={styles.label}>Contact</p>
      <h2 id="contact-title" className={styles.title}>
        Let&rsquo;s talk.
      </h2>
      <p className={styles.lede}>I&rsquo;m open to {lookingFor}.</p>
      <div className={styles.actions}>
        <Link href="/contact" className={styles.primary}>
          Get in touch <span aria-hidden="true">→</span>
        </Link>
        <a href={profile.calendly} target="_blank" rel="noreferrer noopener" className={styles.link}>
          Book a call <span aria-hidden="true">↗</span>
        </a>
        <a href={`mailto:${profile.email}`} className={styles.link}>
          {profile.email}
        </a>
        <a href="/Ali_Azam_Kazmi_.pdf" target="_blank" rel="noreferrer noopener" className={styles.link}>
          Résumé (PDF) <span aria-hidden="true">↗</span>
        </a>
      </div>
    </section>
  );
}
