import Globe from "@/components/world/Globe";
import { places } from "@/content/places";
import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import SortIt from "@/components/play/SortIt";
import { skillsLibrary, tools } from "@/content/tools";
import { ContainerScroll } from "@/components/ui-ace/container-scroll-animation";
import { Scene } from "@/components/ui";
import { MotionRoot } from "@/components/ui-ace/motion-root";
import ResultStage from "@/components/play/ResultStage";
import { Gallery, SmallResults, Steps, Takeoff, ToolList } from "@/components/play/Stops";
import FlightLine from "@/components/play/FlightLine";
import SortMess from "@/components/play/SortMess";
import SkyPlay from "@/components/play/SkyPlay";
import RingsPlay from "@/components/play/RingsPlay";
import { designPicks, method, moreProblems, problems, writingPicks } from "@/content/problems";
import { links, lookingFor, profile } from "@/content/profile";
import { studioPieces } from "@/content/studio";
import { readJourney } from "@/content/journey";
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

/** The 3D set that stands for each result (components/covers/scenes.ts). */
const art: Record<string, string> = { billing: "mappls-shop", answers: "intouch", roles: "indane-yatra-mitra", coupons: "dumbmoney" };
const journey = readJourney();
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
          <p className="absolute left-5 max-w-[24ch] text-white max-xl:hidden xl:top-1/2 xl:left-10 xl:-translate-y-1/2 xl:text-lg">
            Product owner in New Delhi. I find the real problem, design the answer and ship it.
          </p>
          <div className="absolute inset-x-5 bottom-22 md:bottom-6 xl:inset-x-auto xl:top-1/2 xl:right-10 xl:bottom-auto xl:max-w-[15rem] xl:-translate-y-1/2 [&_a]:pointer-events-auto">
            <p className="text-white max-xl:mx-auto max-xl:max-w-[34ch] md:max-xl:max-w-[60ch] max-xl:text-center xl:text-lg">
              <span className="xl:hidden">Product owner in New Delhi. </span>Looking for {lookingFor}.
            </p>
            <div data-pull className="mt-4 flex flex-wrap gap-2 max-xl:justify-center">
              <a href="/Ali_Azam_Kazmi_.pdf" target="_blank" rel="noreferrer" className="inline-flex min-h-11 items-center rounded-full bg-white px-5 font-medium text-black no-underline transition-colors hover:bg-hot">
                Résumé (PDF)
              </a>
              <a href={profile.calendly} target="_blank" rel="noreferrer" className="inline-flex min-h-11 items-center rounded-full bg-signal px-5 font-medium text-white no-underline transition-colors hover:bg-white hover:text-black">
                Book a call
              </a>
              <Link href="/fly" className="hidden min-h-11 md:inline-flex items-center rounded-full bg-[#151c3a] px-5 font-medium text-white no-underline transition-colors hover:bg-white hover:text-black">
                Fly through my work
              </Link>
            </div>
          </div>
        </RingsPlay>

        <FlightLine>
        <section id="journey" data-section="Journey" className="pt-12 md:pt-20">
          <div className={`${shell} relative z-10 mb-8 flex flex-wrap items-end justify-between gap-x-12 gap-y-4`}>
            <h2 className={h2}>
              My journey, <em className="font-serif font-normal">flown</em>
            </h2>
            <p className="max-w-[34ch] text-lg">Keep scrolling to fly it, from my first year of college to now. Every ring is one real step.</p>
          </div>
          <SkyPlay stops={journey} />
        </section>

        <section id="work" data-section="Work" className={`${shell} pt-28 md:pt-40`}>
          <h2 className={`${h2} mb-10 md:mb-16`}>
            Four messes, <em className="font-serif font-normal">sorted</em>
          </h2>
          <ResultStage
            items={problems.map((q) => ({
              key: q.id,
              cover: `/covers/${art[q.id]}.webp`,
              name: q.name,
              value: q.value,
              label: q.label,
              children: (
                <>
                  <h3 className="mt-4 text-2xl leading-tight font-semibold text-white">{q.problem}</h3>
                  <p className="mt-3 mb-4 text-neutral-300">{q.did}</p>
                  <Link href={q.href} className={more}>
                    Read about {q.name.replace(/,.*/, "")} <span aria-hidden="true">→</span>
                  </Link>
                </>
              ),
            }))}
          />
          <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: jsonLd(workListJsonLd(problems)) }} />
        </section>

        <section data-section="Results" className={`${shell} pt-28 md:pt-40`}>
          <div>
          <SmallResults items={moreProblems.map((p) => ({ value: p.change, text: `${p.problem}. ${p.did}` }))} />
          <Link href="/missions" className={`${more} mt-6`}>
            All projects <span aria-hidden="true">→</span>
          </Link>
          </div>
        </section>

        <section id="method" data-section="Method" className="pt-28 md:pt-40">
          <SortMess
            title={
              <h2 className={h2}>
                How I sort <em className="font-serif font-normal">one out</em>
              </h2>
            }
            steps={method}
          >
            <Steps items={method} />
          </SortMess>
          <div className={shell}>
            <Link href="/decisions" className={`${more} mt-8`}>
              Seven decisions, and what each one was based on <span aria-hidden="true">→</span>
            </Link>
          </div>
        </section>

        <section id="tools" data-section="Free tools" className={`${shell} pt-28 md:pt-40`}>
          <h2 className={h2}>Now sort yours</h2>
          <p className="mt-5 mb-10 max-w-[52ch] text-lg">Drag each idea to where it belongs. The list puts itself in order. This is one of {tools.length + 1} free tools here, with no sign-up.</p>
          <SortIt />
          <Link href="/tools/impact-effort-matrix" className={`${more} mt-6`}>
            Use it with your own list <span aria-hidden="true">→</span>
          </Link>
          <div className="mt-16 md:mt-24">
            <ToolList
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
          <Gallery items={design.map((p) => ({ slug: p.slug, cover: p.cover!, title: p.title, alt: `${p.title}: ${p.brief}`, text: `${p.brief} ${p.status === "client" ? "Client work." : "Independent project."}` }))} />
          <Link href="/studio" className={`${more} mt-6`}>
            All design work <span aria-hidden="true">→</span>
          </Link>
          </div>
        </section>

        <section data-section="Playground" className={`${shell} pt-28 md:pt-40`}>
          <Takeoff href="/fly" title="Rather fly through all this?" text="Twelve jets, each carrying a problem I’ve worked on. Bring them down with Juno, my AI co-pilot." action="Take off" />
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
                  <span data-tilt className="block overflow-hidden rounded-xl">
                    <Image src={`/covers/${w.href.split("/").pop()}.webp`} alt="" width={1200} height={796} sizes="(max-width: 768px) 92vw, 400px" className="block h-auto w-full transition-transform duration-500 ease-out group-hover/w:scale-[1.04]" />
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

        <section id="places" data-section="Places" className="pt-28 md:pt-40">
          <div className={shell}>
            <h2 className={h2}>
              Every page is a <em className="font-serif font-normal">place</em>
            </h2>
            <p className="mt-5 max-w-[46ch] text-lg">Spin the planet and pick one. The jet will take you. See all {places.length} and it turns gold.</p>
          </div>
          <div className="mt-6 h-[74svh] min-h-[26rem] md:h-[92svh]">
            <Globe />
          </div>
        </section>

        <section id="contact" data-section="Contact" className="relative overflow-hidden pt-44 text-center md:pt-64">
          <div aria-hidden="true" className="absolute inset-0 -z-20 bg-[radial-gradient(60%_50%_at_50%_100%,rgb(47_77_255/0.62),transparent_78%)]" />
          <div className="relative px-5">
            <h2 className={h2}>
              Got a mess? <em className="font-serif font-normal">Bring it.</em>
            </h2>
            <p className="mt-5 mb-8 text-lg">{profile.email}</p>
            <div data-pull className="flex flex-wrap justify-center gap-3">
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
          <Scene ring="design" ali centre />
        </section>
        </FlightLine>
      </div>
    </MotionRoot>
  );
}
