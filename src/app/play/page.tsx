import type { Metadata } from "next";
import { NextStep, PageHeader } from "@/components/ui";
import AceCard from "@/components/playground/AceCard";
import BlackHole from "@/components/playground/BlackHole";
import FaxTerminal from "@/components/playground/FaxTerminal";
import Tunnel from "@/components/play/Tunnel";
import ToolShelf from "@/components/playground/ToolShelf";
import { profile } from "@/content/profile";
import { toolkit } from "@/content/toolkit";
import { breadcrumbJsonLd, jsonLd, withOpenGraph } from "@/lib/seo";
import styles from "./play.module.scss";

export const metadata: Metadata = withOpenGraph({
  title: { absolute: "Playground: Interactive 3D Experiments · Ali Azam Kazmi" },
  description: "Interactive 3D experiments by Ali Azam Kazmi: a black hole you can dive into, a fax machine that prints a résumé, a playing card and 3D logos.",
  alternates: { canonical: "/play" },
});

/** The interactive pieces made for earlier versions of the site, kept working. */
export default function PlayPage() {
  return (
    <div className={styles.play}>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: jsonLd(breadcrumbJsonLd([{ name: "Home", path: "/" }, { name: "Playground", path: "/play" }])) }} />
      <PageHeader scene="design" title="Things I made just to play with" lede="Experiments in 3D and motion. None of them has a job." />

      <section className={styles.hole} data-section="Black hole">
        <BlackHole />
        <div className={styles.holeText}>
          <h2 className={styles.title}>A black hole</h2>
          <p className={styles.text}>Drag to go round it. Press and hold to fall in.</p>
        </div>
      </section>

      <section data-section="Design tunnel">
        <Tunnel title="A tunnel of design work">
          <p className={styles.row}>Scroll through my design work in 3D, when your device can draw it.</p>
        </Tunnel>
      </section>

      <section className={styles.pair} data-section="Fax">
        <div>
          <h2 className={styles.title}>A fax machine with my résumé in it</h2>
          <p className={styles.text}>Swipe the pass through the reader. It prints, and the PDF downloads.</p>
        </div>
        <FaxTerminal
          sheet={{
            name: profile.name,
            role: profile.currentRole,
            place: profile.location,
            numbers: [
              { value: 4, suffix: "×", label: "collections on Mappls Shop" },
              { value: 80, suffix: "%", label: "less manual work" },
              { value: 10000, suffix: "+", label: "active vehicles on Intouch" },
            ],
          }}
        />
      </section>

      <section className={styles.pair} data-section="Card">
        <div>
          <h2 className={styles.title}>A card up my sleeve</h2>
          <p className={styles.text}>Move over it to tilt it. Click to turn it over.</p>
        </div>
        <AceCard />
      </section>

      <section className={styles.row} data-section="Logos">
        <h2 className={styles.title}>What I build with</h2>
        <ToolShelf tools={toolkit} />
      </section>

      <NextStep href="/fly" title="Clear the sky" premise="A jet, an AI co-pilot and twelve problems to bring down. Each one is a piece of my work." />
      <NextStep href="/galaxy" title="A galaxy of my projects" premise="The 3D star map from an earlier version of this site. Each star is a project." />
    </div>
  );
}
