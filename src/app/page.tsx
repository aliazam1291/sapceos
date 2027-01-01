import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { CardBody, CardContainer, CardItem } from "@/components/ui-ace/3d-card";
import { ThreeDMarquee } from "@/components/ui-ace/3d-marquee";
import { ContainerScroll } from "@/components/ui-ace/container-scroll-animation";
import { LampContainer } from "@/components/ui-ace/lamp";
import { MotionRoot } from "@/components/ui-ace/motion-root";
import { Spotlight } from "@/components/ui-ace/spotlight-new";
import { Timeline } from "@/components/ui-ace/timeline";
import CardsPlay from "@/components/play/CardsPlay";
import HeroPlay from "@/components/play/HeroPlay";
import { designPicks, method, moreProblems, problems, writingPicks } from "@/content/problems";
import { education, links, lookingFor, profile } from "@/content/profile";
import { studioPieces } from "@/content/studio";
import { allKeywords } from "@/lib/keywords";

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

/** The wall of his own design work behind the headline, in four columns. */
const wall = [
  "wolf-casa-site", "web3-nft-marketplace-ui-multi-page-figma", "rois-logo-clothing-brand", "sunder-masala-site",
  "dark-health-dashboard-ui", "sunder-masala-case", "ar-vr-web-design-map-ar-vr", "poster-illustration",
  "tedx-srmist-web-design-app-design", "dumb-money", "leanmultiverse-logo-and-branding", "a3-poster",
  "talent-connect-logo-brand-identity-visua", "vivo-mood-board-ui-inspiration-design-mo", "independence-day-template", "wolf-casa-site",
].map((n) => `/studio/dome/${n}.webp`);

const glow = ["from-sky-500/35", "from-violet-500/35", "from-emerald-500/30", "from-amber-500/30"];
const shell = "mx-auto w-full max-w-7xl px-5 md:px-10";
const h2 = "text-balance text-4xl leading-[1.05] font-semibold tracking-tight text-white md:text-6xl";
const more = "inline-flex min-h-11 items-center gap-2 font-medium text-sky-300 no-underline hover:underline";
const solid = "inline-flex min-h-12 items-center rounded-lg bg-white px-6 font-semibold text-black no-underline transition-colors hover:bg-sky-200";
const ghost = "inline-flex min-h-12 items-center rounded-lg border border-solid border-neutral-600 bg-black/60 px-6 font-semibold text-white no-underline transition-colors hover:border-white";

export default function Home() {
  return (
    <MotionRoot>
      <div data-night className="overflow-x-clip bg-black text-neutral-300">
        <HeroPlay>
          <div aria-hidden="true" className="pointer-events-none absolute inset-0 bg-[linear-gradient(to_top,#000_42%,transparent_66%)] md:bg-none" />
          <Spotlight />
          <div className={`${shell} pointer-events-none relative z-10 py-10 select-text [&_a]:pointer-events-auto`}>
            <h1 className="max-w-[13ch] text-[2.75rem] leading-[1] font-semibold tracking-tight text-balance text-white md:text-[clamp(3.5rem,6vw,6rem)]">
              I design, build and ship products.
            </h1>
            <p className="mt-6 mb-8 max-w-[46ch] text-lg text-neutral-300">
              I’m Ali, a product owner in New Delhi. I work out what to build, design it, and see it through to launch. I’m looking for {lookingFor}.
            </p>
            <div className="flex flex-wrap gap-3">
              <a href="/Ali_Azam_Kazmi_.pdf" target="_blank" rel="noreferrer" className={solid}>
                Résumé (PDF)
              </a>
              <a href={profile.calendly} target="_blank" rel="noreferrer" className={ghost}>
                Book a call
              </a>
            </div>
          </div>
        </HeroPlay>

        <section id="work" data-section="Work" className={`${shell} pt-24 md:pt-36`}>
          <h2 className={h2}>Four problems, and what changed</h2>
          <CardsPlay>
          <ul className="mt-12 grid list-none gap-6 p-0 md:grid-cols-2">
            {problems.map((p, i) => (
              <li key={p.id} data-card className="relative">
                <CardContainer containerClassName="block h-full py-0" className="h-full">
                  <CardBody className="relative flex h-full w-full flex-col rounded-2xl border border-solid border-white/15 bg-neutral-950 p-6 md:p-9">
                    <div aria-hidden="true" className={`absolute inset-0 rounded-2xl bg-radial-[at_85%_0%] ${glow[i]} to-transparent to-60%`} />
                    <div data-slot aria-hidden="true" className="relative mx-auto mb-4 size-52 cursor-grab touch-pan-y md:absolute md:top-5 md:right-5 md:mb-0 md:size-[min(15rem,42%)] md:h-60">
                      <Image src={`/play/${p.id}.webp`} alt="" fill sizes="240px" className="pointer-events-none object-contain group-data-play/play:invisible" />
                    </div>
                    <CardItem translateZ={60} className="relative text-6xl leading-none font-semibold tracking-tighter text-white lg:text-7xl">
                      {p.value}
                    </CardItem>
                    <CardItem translateZ={45} className="relative mt-3 max-w-[22ch] text-neutral-200">
                      {p.label}
                    </CardItem>
                    <CardItem as="h3" translateZ={35} className="relative mt-8 max-w-[22ch] md:mt-20 text-2xl leading-tight font-semibold text-white">
                      {p.problem}
                    </CardItem>
                    <CardItem as="p" translateZ={25} className="relative mt-3 mb-6 max-w-[52ch] text-neutral-300">
                      {p.did}
                    </CardItem>
                    <CardItem translateZ={25} className="relative mt-auto">
                      <Link href={p.href} className={more}>
                        {p.name} <span aria-hidden="true">→</span>
                      </Link>
                    </CardItem>
                  </CardBody>
                </CardContainer>
              </li>
            ))}
          </ul>
          </CardsPlay>
          <ul className="mt-6 grid list-none gap-px overflow-hidden rounded-2xl border border-solid border-white/15 bg-white/15 p-0 md:grid-cols-2 lg:grid-cols-4">
            {moreProblems.map((p) => (
              <li key={p.problem} className="bg-neutral-950 p-6">
                <strong className="text-xl text-white">{p.change}</strong>
                <p className="mt-2 text-neutral-300">{p.problem}. {p.did}</p>
              </li>
            ))}
          </ul>
          <Link href="/missions" className={`${more} mt-6`}>
            All projects <span aria-hidden="true">→</span>
          </Link>
        </section>

        <section data-section="DumbMoney">
          <ContainerScroll
            titleComponent={
              <div className="mb-16 md:mb-24">
                <h2 className={h2}>I run my own product too</h2>
                <p className="mx-auto mt-5 max-w-[52ch] text-lg text-neutral-300">
                  DumbMoney finds coupon codes and checks each one before it goes live. I’m the founder and Chief Product Officer.{" "}
                  <Link href="/dumbmoney" className="text-sky-300">
                    Read the story
                  </Link>
                </p>
              </div>
            }
          >
            <Image src="/ventures/dumbmoney.png" alt="The DumbMoney home page" width={1440} height={810} sizes="(max-width: 768px) 92vw, 1024px" className="h-full w-full object-cover object-left-top" />
          </ContainerScroll>
        </section>

        <section id="method" data-section="Method" className={shell}>
          <h2 className={h2}>How I work through a problem</h2>
          <ol className="mt-12 grid list-none gap-x-12 gap-y-10 p-0 md:grid-cols-2">
            {method.map((m) => (
              <li key={m.step} className="border-0 border-t border-solid border-white/20 pt-6">
                <h3 className="text-2xl font-semibold text-white">{m.step}</h3>
                <p className="mt-3 max-w-[48ch]">{m.how}</p>
                <p className="mt-3 text-sky-300">{m.example}</p>
              </li>
            ))}
          </ol>
          <Link href="/decisions" className={`${more} mt-8`}>
            Seven decisions, and what each one was based on <span aria-hidden="true">→</span>
          </Link>
        </section>

        <section id="design" data-section="Design" className={`${shell} pt-28 md:pt-40`}>
          <h2 className={h2}>Design work</h2>
          <div aria-hidden="true" className="relative mt-10">
            <ThreeDMarquee images={wall} className="h-[26rem] w-full md:h-[36rem]" />
            <div className="pointer-events-none absolute inset-0 bg-[linear-gradient(to_top,#000,transparent_30%,transparent_80%,#000)]" />
          </div>
          <ul className="mt-12 grid list-none gap-6 p-0 md:grid-cols-2">
            {design.map((p) => (
              <li key={p.slug}>
                <CardContainer containerClassName="block py-0" className="block">
                  <div className="overflow-hidden rounded-2xl border border-solid border-white/15">
                    <Image src={p.cover!} alt={`${p.title}: ${p.brief}`} width={1200} height={800} sizes="(max-width: 768px) 92vw, 600px" className="block aspect-[3/2] h-auto w-full object-cover" />
                  </div>
                </CardContainer>
                <h3 className="mt-4 text-xl font-semibold text-white">{p.title}</h3>
                <p className="mt-1 max-w-[60ch]">
                  {p.brief} {p.status === "client" ? "Client work." : "Independent project."}
                </p>
              </li>
            ))}
          </ul>
          <Link href="/studio" className={`${more} mt-6`}>
            All design work <span aria-hidden="true">→</span>
          </Link>
        </section>

        <section id="experience" data-section="Experience" className={`${shell} pt-28 md:pt-40`}>
          <h2 className={h2}>Where I’ve worked</h2>
          <Timeline
            data={work.map((w) => ({
              title: w.when,
              content: (
                <>
                  <h3 className="text-2xl font-semibold text-white">{w.org}</h3>
                  <p className="mt-2 max-w-[56ch] text-lg">{w.what}</p>
                </>
              ),
            }))}
          />
          <Link href="/mission-history" className={more}>
            Every role in detail <span aria-hidden="true">→</span>
          </Link>
        </section>

        <section id="writing" data-section="Writing" className={`${shell} py-28 md:py-40`}>
          <h2 className={h2}>Things I’ve written</h2>
          <ul className="mt-10 list-none p-0">
            {writingPicks.map((w) => (
              <li key={w.href} className="border-0 border-t border-solid border-white/20">
                <Link href={w.href} className="block py-6 text-xl font-medium text-white no-underline hover:text-sky-300 md:text-3xl">
                  {w.title}
                </Link>
              </li>
            ))}
          </ul>
          <Link href="/writing" className={`${more} mt-4`}>
            All writing <span aria-hidden="true">→</span>
          </Link>
        </section>

        <section id="contact" data-section="Contact" className="-mb-44 pb-0">
          <LampContainer>
            <h2 className={`${h2} text-center`}>Got a problem that needs an owner?</h2>
            <p className="mt-5 mb-8 text-lg">{profile.email}</p>
            <div className="flex flex-wrap justify-center gap-3">
              <a href={`mailto:${profile.email}`} className={solid}>
                Email me
              </a>
              <a href={profile.calendly} target="_blank" rel="noreferrer" className={ghost}>
                Book a call
              </a>
              <a href={linkedin} target="_blank" rel="noreferrer" className={ghost}>
                LinkedIn
              </a>
            </div>
          </LampContainer>
        </section>
      </div>
    </MotionRoot>
  );
}
