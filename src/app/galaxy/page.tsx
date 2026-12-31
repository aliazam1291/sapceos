import type { Metadata } from "next";
import { genreKeywords, identityKeywords, keywordsFor } from "@/lib/keywords";
import { NextStep, PageHeader } from "@/components/ui";
import Crumbs from "@/components/Crumbs";
import GalaxyClientLoader from "./GalaxyClientLoader";
import styles from "./galaxyPage.module.scss";

export const metadata: Metadata = {
  title: "Galaxy — Interactive 3D View of the Work",
  description: "An interactive WebGL galaxy where every star system is one of Ali Azam Kazmi's products. Fly between projects and open their case studies.",
  keywords: keywordsFor(genreKeywords, identityKeywords),
  alternates: { canonical: "/galaxy" },
  // Thin by nature (2026-11-18, SEO audit: 12 words of text): an interactive
  // map of the same projects /missions lists in full. Kept for visitors, out
  // of the index and the sitemap; its links are still followed.
  robots: { index: false, follow: true },
};

export default function GalaxyPage() {
  return (
    <>
      <Crumbs name="Galaxy" path="/galaxy" />
      <PageHeader title="The old galaxy, in 3D" lede="This site used to be a flight through space. The map still works: every star is one of my projects. Drag to turn it, and click a star to open it." />
      <div className={styles.galaxy}>
        <GalaxyClientLoader />
      </div>
      <NextStep href="/missions" title="The same projects, as a list" />
    </>
  );
}
