import type { Metadata } from "next";
import Link from "next/link";
import { ButtonLink, NextStep, PageHeader, Section, ui } from "@/components/ui";
import { faqs } from "@/content/faq";
import { breadcrumbJsonLd, faqJsonLd, jsonLd } from "@/lib/seo";
import { identityKeywords, keywordsFor, roleKeywords } from "@/lib/keywords";
import styles from "./faq.module.scss";

/*
 * Common questions (2026-09-24). Ali: "we need a FAQ page, I think that
 * will help to get more SEO."
 *
 * The premise needed correcting and the correction shaped the page: Google
 * deprecated FAQ rich results on 7 May 2026, so this earns no dropdown in
 * the results list. What it does earn is (a) a recruiter's screening
 * questions answered before they have to ask, and (b) grounding for answer
 * engines, which do read structured Q&A and are where a growing share of
 * "what has this person built" queries now land.
 *
 * Text-only content, so: a panel of rows, no object per question. The
 * station is the page's one object — a relay where questions come in.
 */

const description =
  "Straight answers about Ali Azam Kazmi: the roles he is after, why an engineer is moving into product management, what he has shipped, and what was measured.";

export const metadata: Metadata = {
  // No "Product Manager" after the name: he does not hold the title yet
  // (PROFILE.md), and a tab title is a claim like any other (2026-11-12).
  title: { absolute: "Questions & Answers for Recruiters · Ali Azam Kazmi" },
  description,
  keywords: keywordsFor(
    ["hire Ali Azam Kazmi", "engineer to product manager", "product manager questions", "what has Ali Azam Kazmi built"],
    identityKeywords,
    roleKeywords.slice(0, 8),
  ),
  alternates: { canonical: "/faq" },
  openGraph: {
    type: "website",
    title: "Questions & Answers — Ali Azam Kazmi",
    description,
    url: "/faq",
    images: [{ url: "/opengraph-image", width: 1200, height: 630, alt: "Ali Azam Kazmi" }],
  },
};

export default function FaqPage() {
  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: jsonLd(
            faqJsonLd(faqs),
            breadcrumbJsonLd([
              { name: "Home", path: "/" },
              { name: "Questions", path: "/faq" },
            ]),
          ),
        }}
      />
      <PageHeader sky="sunrise" scene="products"
       
        title="Questions, answered"
        lede="What people usually ask on a first call. Where something hasn’t been measured, the answer says so."
      />

      <Section id="questions" data-section="Questions">
        <dl className={styles.list}>
          {faqs.map((f) => (
            <div key={f.q} className={styles.row}>
              <dt className={styles.q}>
                <h2 className={styles.qText}>{f.q}</h2>
              </dt>
              <dd className={styles.a}>
                {f.a.map((p, i) => (
                  <p key={i}>{p}</p>
                ))}
                {f.more ? (
                  f.more.href.startsWith("/") && !f.more.href.endsWith(".pdf") ? (
                    <Link href={f.more.href} className={styles.more}>
                      {f.more.label} <span aria-hidden="true">&rarr;</span>
                    </Link>
                  ) : (
                    <a href={f.more.href} className={styles.more} target="_blank" rel="noreferrer noopener">
                      {f.more.label} <span aria-hidden="true">↗</span>
                    </a>
                  )
                ) : null}
              </dd>
            </div>
          ))}
        </dl>

        <div data-pull className={ui.buttonRow}>
          <ButtonLink href="/contact" primary>
            Ask something else
          </ButtonLink>
          <ButtonLink href="/Ali_Azam_Kazmi_.pdf" external>
            Résumé (PDF)
          </ButtonLink>
        </div>
      </Section>

      <NextStep
        href="/missions"
        title="See the projects"
        premise="Every product, each with the problem, the decisions, and whether anything was measured."
      />
    </>
  );
}
