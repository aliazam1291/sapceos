import type { Metadata } from "next";
import Link from "next/link";
import FlyPlay from "@/components/fly/FlyPlay";
import { waves } from "@/content/flight";
import { profile } from "@/content/profile";
import { breadcrumbJsonLd, jsonLd, withOpenGraph } from "@/lib/seo";

export const metadata: Metadata = withOpenGraph({
  title: { absolute: "Clear the Sky: Fly Through My Portfolio · Ali Azam Kazmi" },
  description: "A browser game that is also a product portfolio. Fly a jet with an AI co-pilot, bring down twelve problems and see how Ali sorted each one.",
  alternates: { canonical: "/fly" },
});

const pill = "inline-flex min-h-12 items-center rounded-full px-6 font-semibold no-underline transition-colors";

export default function Fly() {
  return (
    <div data-night className="bg-ground text-neutral-300">
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: jsonLd(breadcrumbJsonLd([{ name: "Home", path: "/" }, { name: "Clear the sky", path: "/fly" }])) }} />
      <FlyPlay
        waves={waves}
        actions={
          <>
            <a href={`mailto:${profile.email}`} className={`${pill} bg-white text-black hover:bg-hot`}>
              Email me
            </a>
            <a href={profile.calendly} target="_blank" rel="noreferrer" className={`${pill} bg-signal text-white hover:bg-white hover:text-black`}>
              Book a call
            </a>
            <a href="/Ali_Azam_Kazmi_.pdf" target="_blank" rel="noreferrer" className={`${pill} bg-[#2a3566] text-white hover:bg-signal`}>
              Résumé (PDF)
            </a>
          </>
        }
      >
        <h1 className="text-[clamp(3rem,8vw,7rem)] leading-[0.92] font-medium tracking-[-0.045em] text-white">
          Clear <em className="font-serif font-normal">the sky</em>
        </h1>
        <p className="mt-5 max-w-[38ch] text-lg text-white md:text-xl">Twelve jets, and each one is carrying a problem. Bring them down with Juno, my AI co-pilot, and see how I sorted it.</p>
      </FlyPlay>

      <section id="manifest" data-section="The work" className="mx-auto w-full max-w-7xl px-5 pt-24 pb-28 md:px-10 md:pt-36">
        <h2 className="text-[clamp(2.25rem,5vw,4.5rem)] leading-none font-medium tracking-[-0.045em] text-white">What they’re carrying</h2>
        <p className="mt-5 max-w-[46ch] text-lg">Everything in the game, if you’d rather read than fly.</p>
        <div className="mt-14 grid gap-x-12 gap-y-14 md:grid-cols-2">
          {waves.map((w) => (
            <div key={w.id}>
              <h3 className="text-2xl font-medium text-white">
                <Link href={w.href} className="inline-flex min-h-11 items-center text-white underline-offset-4 hover:underline">
                  {w.name}
                </Link>
              </h3>
              <ul className="mt-2 list-none p-0">
                {w.targets.map((t) => (
                  <li key={t.id} className="mt-5">
                    <Link href={t.href} className="inline-flex min-h-11 items-center text-lg font-medium text-hot no-underline hover:underline">
                      {t.title}
                    </Link>
                    <p className="max-w-[52ch]">{t.line}</p>
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </div>
      </section>
    </div>
  );
}
