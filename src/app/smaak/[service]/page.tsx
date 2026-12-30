import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ButtonLink, NextStep, PageHeader, Section, SectionHead } from "@/components/ui";
import { getSmaakService, smaakServices } from "@/content/smaak-services";
import { studio, studioPieces, studioServices } from "@/content/studio";
import { profile } from "@/content/profile";
import { breadcrumbJsonLd, faqJsonLd, jsonLd, personId, withOpenGraph } from "@/lib/seo";
import { siteUrl } from "@/lib/site";
import styles from "../../tools/pages.module.scss";

type Params = { params: Promise<{ service: string }> };

export const dynamicParams = false;

export function generateStaticParams() {
  return smaakServices.map((s) => ({ service: s.slug }));
}

export async function generateMetadata({ params }: Params): Promise<Metadata> {
  const { service } = await params;
  const s = getSmaakService(service);
  if (!s) return {};
  return withOpenGraph({
    title: { absolute: s.title },
    description: s.description,
    keywords: s.keywords,
    alternates: { canonical: `/smaak/${s.slug}` },
  });
}

/*
 * One Smaak.ux service (2026-12-30). Real pieces only, from content/studio.ts;
 * no price, timeline or result appears, because none is on file.
 */
export default async function SmaakServicePage({ params }: Params) {
  const { service } = await params;
  const s = getSmaakService(service);
  if (!s) notFound();
  const path = `/smaak/${s.slug}`;
  const offer = studioServices.find((x) => x.name === s.service);
  // Pieces with a cover first, so a text-only card is never a tall empty box
  // between two pictures.
  const pieces = studioPieces.filter((p) => s.kinds.includes(p.kind)).sort((a, b) => Number(!a.cover) - Number(!b.cover));
  const clients = pieces.filter((p) => p.status === "client" && p.client).map((p) => p.client as string);
  const siblings = smaakServices.filter((x) => x.slug !== s.slug);

  const faqs = [
    ...(clients.length
      ? [{ q: `Who have you done ${s.service.toLowerCase()} work for?`, a: [`Clients on file include ${clients.join(", ")}. Every piece on this page is real work, linked to the full project where it is public.`] }]
      : []),
    { q: "Where can I see more of your work?", a: [`On Behance (${studio.behance.replace("https://", "")}) and Figma (${studio.figma.replace("https://", "")}). The Smaak.ux page on this site shows every client.`] },
    { q: "What do you design and build with?", a: ["Figma for design. For code: Next.js, React, React Native, Angular and Node.js."] },
    { q: "How do I start a project?", a: [`Send the brief through the contact page, email ${profile.email}, or book a call. Tell me what it is for, who it is for and when you need it.`] },
  ];

  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: jsonLd(
            {
              "@context": "https://schema.org",
              "@type": "Service",
              name: `${s.service} by Smaak.ux`,
              serviceType: s.service,
              description: s.description,
              url: `${siteUrl}${path}`,
              provider: { "@id": personId },
              areaServed: "IN",
            },
            faqJsonLd(faqs),
            breadcrumbJsonLd([
              { name: "Home", path: "/" },
              { name: "Smaak.ux", path: "/smaak" },
              { name: s.service, path },
            ]),
          ),
        }}
      />
      <PageHeader
        label="Smaak.ux"
        plain={`Smaak.ux · ${s.service}`}
        title={s.h1}
        lede={s.intro}
        figure={
          offer?.cover ? (
            <span className={styles.headerCover}>
              <Image src={offer.cover} alt={offer.piece ?? s.service} width={520} height={407} sizes="260px" />
            </span>
          ) : undefined
        }
        actions={
          <>
            <ButtonLink href="/contact" primary>
              Start a project
            </ButtonLink>
            <ButtonLink href={profile.calendly} external>
              Book a call ↗
            </ButtonLink>
          </>
        }
      />

      {pieces.length ? (
        <Section id="work" data-section="Work">
          <SectionHead label={`${pieces.length} pieces`} title={`${s.service} on file`} />
          <ul className={styles.grid}>
            {pieces.map((p) => {
              const href = p.behance ?? p.site;
              return (
                <li key={p.slug} className={styles.card}>
                  {p.cover ? (
                    <span className={styles.cardCover}>
                      <Image src={p.cover} alt={`${p.title}: ${p.brief}`} fill sizes="(max-width: 700px) 92vw, 30vw" />
                    </span>
                  ) : null}
                  <span className={styles.cardKind}>{p.status === "client" ? "Client" : "Own work"}{p.industry ? ` · ${p.industry}` : ""}</span>
                  <h3 className={styles.cardName}>
                    {href ? (
                      <a href={href} className={styles.cardLink} target="_blank" rel="noreferrer noopener">
                        {p.title}
                      </a>
                    ) : (
                      p.title
                    )}
                  </h3>
                  <p className={styles.cardLine}>{p.brief}</p>
                  {href ? (
                    <span className={styles.cardMore} aria-hidden="true">
                      {p.behance ? "See it on Behance ↗" : "Visit the site ↗"}
                    </span>
                  ) : null}
                </li>
              );
            })}
          </ul>
        </Section>
      ) : null}

      <Section id="questions" data-section="Questions">
        <SectionHead label={`${faqs.length} questions`} title="Common questions" />
        <dl className={styles.faq}>
          {faqs.map((f) => (
            <div key={f.q} className={styles.faqRow}>
              <dt>{f.q}</dt>
              <dd>
                {f.a.map((p) => (
                  <p key={p}>{p}</p>
                ))}
              </dd>
            </div>
          ))}
        </dl>
      </Section>

      <Section id="services" data-section="Services">
        <SectionHead
          label="Smaak.ux"
          title="Other services"
          action={
            <Link href="/smaak" className={styles.cardMore}>
              The studio →
            </Link>
          }
        />
        <ul className={styles.siblings}>
          {siblings.map((x) => (
            <li key={x.slug}>
              <Link href={`/smaak/${x.slug}`}>{x.service}</Link>
            </li>
          ))}
        </ul>
      </Section>

      <NextStep href="/contact" label="Next · Contact" title={`Talk about your ${s.service.toLowerCase()} project`} premise="Send the brief through the contact page, or book a call." />
    </>
  );
}
