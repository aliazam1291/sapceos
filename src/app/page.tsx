import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import SortIt from "@/components/play/SortIt";
import { skillsLibrary, tools } from "@/content/tools";
import { ContainerScroll } from "@/components/ui-ace/container-scroll-animation";
import { Scene } from "@/components/ui";
import { MotionRoot } from "@/components/ui-ace/motion-root";
import { Billboards, Detour, DirectionBoard, Milestones, SmallGantry, Turns } from "@/components/play/Stops";
import RoadLine from "@/components/play/RoadLine";
import RoadPlay from "@/components/play/RoadPlay";
import RingsPlay from "@/components/play/RingsPlay";
import { designPicks, method, moreProblems, problems, writingPicks } from "@/content/problems";
import { education, links, lookingFor, profile } from "@/content/profile";
import { studioPieces } from "@/content/studio";
import { rings } from "@/content/rings";
import { allKeywords } from "@/lib/keywords";
import { jsonLd, workListJsonLd } from "@/lib/seo";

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
  { when: "2020 to 2024", org: education.school, what: `${education.degree}, ${education.detail.replace(" / ", "\u00a0/\u00a0")}.` },
];

const design = designPicks.map((slug) => studioPieces.find((p) => p.slug === slug)!);
const linkedin = links.find((l) => l.label === "LinkedIn")!.href;

const shell = "mx-auto w-full max-w-7xl px-5 md:px-10";
const h2 = "text-balance text-[clamp(2.5rem,6vw,6rem)] leading-[0.98] font-medium tracking-[-0.045em] text-white";
const more = "inline-flex min-h-11 items-center gap-2 font-medium text-hot no-underline hover:underline";
const solid = "inline-flex min-h-12 items-center rounded-full bg-white px-6 font-semibold text-black no-underline transition-colors hover:bg-hot";
const ghost = "inline-flex min-h-12 items-center rounded-full border border-solid border-neutral-600 bg-black/60 px-6 font-semibold text-white no-underline transition-colors hover:border-white";

export default function Home() {
  return (
    <MotionRoot>
      <div data-night className="overflow-x-clip bg-ground text-neutral-300">
        <RingsPlay rings={rings}>
          <div className="absolute inset-0 grid place-content-center px-5 text-center">
            <h1 className="text-[clamp(2.5rem,min(5.6vw,8.8svh),5.6rem)] leading-[1.02] font-medium tracking-[-0.045em] text-white">
              I’m <em className="font-serif tracking-[-0.03em]">Ali.</em>
              <br />
              Bring me
              <br />
              the <em className="font-serif tracking-[-0.03em]">mess.</em>
            </h1>
          </div>
          <p className="absolute left-5 max-w-[24ch] text-white max-md:hidden md:top-1/2 md:left-10 md:-translate-y-1/2 lg:text-lg">
            Product owner in New Delhi. I find the real problem, design the answer and ship it.
          </p>
          <div className="absolute inset-x-5 bottom-6 md:inset-x-auto md:top-1/2 md:right-10 md:bottom-auto md:max-w-[15rem] md:-translate-y-1/2 [&_a]:pointer-events-auto">
            <p className="text-white max-md:mx-auto max-md:max-w-[34ch] max-md:text-center lg:text-lg">
              <span className="md:hidden">Product owner in New Delhi. </span>Looking for {lookingFor}.
            </p>
            <div className="mt-4 flex flex-wrap gap-2 max-md:justify-center">
              <a href="/Ali_Azam_Kazmi_.pdf" target="_blank" rel="noreferrer" className="inline-flex min-h-11 items-center rounded-full bg-white px-5 font-medium text-black no-underline transition-colors hover:bg-hot">
                Résumé (PDF)
              </a>
              <a href={profile.calendly} target="_blank" rel="noreferrer" className="inline-flex min-h-11 items-center rounded-full bg-signal px-5 font-medium text-white no-underline transition-colors hover:bg-white hover:text-black">
                Book a call
              </a>
              <Link href="/fly" className="inline-flex min-h-11 items-center rounded-full bg-[#151c3a] px-5 font-medium text-white no-underline transition-colors hover:bg-white hover:text-black">
                Fly through my work
              </Link>
            </div>
          </div>
        </RingsPlay>

        <RoadLine>
        <section id="work" data-section="Work" className="pt-12 md:pt-20">
          <div className={`${shell} relative z-10 mb-4 flex flex-wrap items-end justify-between gap-x-12 gap-y-4`}>
            <h2 className={h2}>
              Four messes, <em className="font-serif font-normal">sorted</em>
            </h2>
            <p className="max-w-[34ch] text-lg">Flip the switch to put the road back together, or take the wheel and sort each one yourself.</p>
          </div>
          <RoadPlay />
          <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: jsonLd(workListJsonLd(problems)) }} />
        </section>

        <section data-section="Results" data-stop="More results" className={`${shell} pt-28 md:pt-40`}>
          <div>
          <SmallGantry items={moreProblems.map((p) => ({ value: p.change, text: `${p.problem}. ${p.did}` }))} />
          <Link href="/missions" className={`${more} mt-6`}>
            All projects <span aria-hidden="true">→</span>
          </Link>
          </div>
        </section>

        <section id="method" data-section="Method" className={`${shell} pt-28 md:pt-40`}>
          <h2 className={h2}>How I sort one out</h2>
          <Turns items={method} />
          <Link href="/decisions" className={`${more} mt-8`}>
            Seven decisions, and what each one was based on <span aria-hidden="true">→</span>
          </Link>
        </section>

        <section id="tools" data-section="Free tools" className={`${shell} pt-28 md:pt-40`}>
          <h2 className={h2}>Now sort yours</h2>
          <p className="mt-5 mb-10 max-w-[52ch] text-lg">Drag each idea to where it belongs. The list puts itself in order. This is one of {tools.length + 1} free tools here, with no sign-up.</p>
          <SortIt />
          <Link href="/tools/impact-effort-matrix" className={`${more} mt-6`}>
            Use it with your own list <span aria-hidden="true">→</span>
          </Link>
          <div className="mt-16 md:mt-24">
            <DirectionBoard
              items={[
                ...[...tools.filter((t) => t.group !== "claude"), ...tools.filter((t) => t.group === "claude"), skillsLibrary].map((t) => ({
                  href: `/tools/${t.slug}`,
                  name: t.name,
                  text: t.description.replace(/^Free [^:]+: /, "").replace(/^./, (c) => c.toUpperCase()),
                })),
                { href: "/tools", name: "All free tools", text: "Every one of them on a single page." },
              ]}
            />
          </div>
        </section>

        <section data-section="DumbMoney">
          <ContainerScroll
            titleComponent={
              <div className="mb-16 md:mb-24">
                <h2 className={h2}>I run my own product too</h2>
                <p className="mx-auto mt-5 max-w-[52ch] text-lg text-neutral-300">
                  DumbMoney finds coupon codes and checks each one before it goes live. I’m the founder and Chief Product Officer.{" "}
                  <Link href="/dumbmoney" className="text-hot">
                    Read the story
                  </Link>
                </p>
              </div>
            }
          >
            <Image src="/ventures/dumbmoney.png" alt="The DumbMoney home page" width={1440} height={810} sizes="(max-width: 768px) 92vw, 1024px" className="h-full w-full object-cover object-left-top" />
          </ContainerScroll>
        </section>

        <section id="design" data-section="Design" className="pt-28 md:pt-40">
          <div className={shell}>
          <h2 className={h2}>Design, up close</h2>
          <Billboards items={design.map((p) => ({ slug: p.slug, cover: p.cover!, title: p.title, alt: `${p.title}: ${p.brief}`, text: `${p.brief} ${p.status === "client" ? "Client work." : "Independent project."}` }))} />
          <Link href="/studio" className={`${more} mt-6`}>
            All design work <span aria-hidden="true">→</span>
          </Link>
          </div>
        </section>

        <section id="experience" data-section="Experience" className={`${shell} pt-28 md:pt-40`}>
          <h2 className={h2}>Where I’ve worked</h2>
          <Milestones items={work} />
          <Link href="/mission-history" className={more}>
            Every role in detail <span aria-hidden="true">→</span>
          </Link>
        </section>

        <section data-section="Playground" className={`${shell} pt-28 md:pt-40`}>
          <Detour href="/fly" title="Rather fly through all this?" text="Twelve jets, each carrying a problem I’ve worked on. Bring them down with Juno, my AI co-pilot." action="Take off" />
          <Link href="/play" className={`${more} mt-6`}>
            More things I made just to play with <span aria-hidden="true">→</span>
          </Link>
        </section>

        <section id="writing" data-section="Writing" className={`${shell} py-28 md:py-40`}>
          <h2 className={h2}>Things I’ve written</h2>
          <ul className="mt-12 grid list-none gap-x-6 gap-y-10 p-0 md:mt-16 md:grid-cols-3">
            {writingPicks.map((w) => (
              <li key={w.href}>
                <Link href={w.href} className="group/w block text-white no-underline">
                  <span className="block overflow-hidden rounded-xl">
                    <Image src={`/posters/${w.href.split("/").pop()}.webp`} alt="" width={1200} height={796} sizes="(max-width: 768px) 92vw, 400px" className="block h-auto w-full transition-transform duration-500 ease-out group-hover/w:scale-[1.04]" />
                  </span>
                  <span className="mt-4 block text-xl leading-snug font-medium underline-offset-4 group-hover/w:underline md:text-2xl">{w.title}</span>
                </Link>
              </li>
            ))}
          </ul>
          <Link href="/writing" className={`${more} mt-4`}>
            All writing <span aria-hidden="true">→</span>
          </Link>
        </section>

        <section id="contact" data-section="Contact" className="relative overflow-hidden pt-44 text-center md:pt-64">
          <div aria-hidden="true" className="absolute inset-0 -z-20 bg-[radial-gradient(60%_50%_at_50%_100%,rgb(47_77_255/0.62),transparent_78%)]" />
          <div className="relative px-5">
            <h2 className={h2}>
              Got a mess? <em className="font-serif font-normal">Bring it.</em>
            </h2>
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
          </div>
          <Scene ring="design" ali="wave" centre />
        </section>
        </RoadLine>
      </div>
    </MotionRoot>
  );
}
