import type { Metadata, Viewport } from "next";
import { Geist, Instrument_Serif } from "next/font/google";
import SiteHeader from "@/components/SiteHeader";
import NextStop from "@/components/NextStop";
import Footer from "@/components/Footer";
import Juno from "@/components/Juno";
import Feel from "@/components/Feel";
import CommandPaletteLoader from "@/components/CommandPaletteLoader";
import { profile } from "@/content/profile";
import { problems } from "@/content/problems";
import { siteUrl } from "@/lib/site";
import { jsonLd, personJsonLd, websiteJsonLd } from "@/lib/seo";
import { allKeywords } from "@/lib/keywords";
import { Analytics } from "@vercel/analytics/next";
import ResumeTracker from "@/components/ResumeTracker";
import Telemetry from "@/components/Telemetry";
import { SpeedInsights } from "@vercel/speed-insights/next";
import "@/styles/globals.scss";
import "@/components/ui-ace/tailwind.css";

const sans = Geist({ subsets: ["latin"], variable: "--font-geist", display: "swap" });
const serif = Instrument_Serif({ subsets: ["latin"], weight: "400", style: "italic", variable: "--font-instrument", display: "swap" });

/** What opens under "Work" in the header: the same four results the front page leads with. */
const short: Record<string, string> = { billing: "collections", answers: "active vehicles", roles: "on Google Play", coupons: "at dumbmoney.in" };
const covers: Record<string, string> = { billing: "mappls-shop", answers: "intouch", roles: "indane-yatra-mitra", coupons: "dumbmoney" };
const work = problems.map((p) => ({ href: p.href, name: p.name.split(",")[0], value: p.value, label: short[p.id], img: `/rings/${covers[p.id]}.webp` }));

export const metadata: Metadata = {
  metadataBase: new URL(siteUrl),
  manifest: "/manifest.webmanifest",
  title: {
    default: `${profile.name} — Product Manager Portfolio · New Delhi`,
    template: `%s — ${profile.name}`,
  },
  description:
    // Leads with the substance, not the job search (external SEO audit,
    // 2026-09-20): what was built, for whom, and the venture.
    "Product manager who designs and builds: 4× collections and 80% less manual work on self-serve billing. Founder of DumbMoney. Open to APM and PM roles.",
  applicationName: profile.name,
  authors: [{ name: profile.name, url: siteUrl }],
  creator: profile.name,
  keywords: allKeywords,
  category: "technology",
  classification: "Portfolio; Product Management; UX Design; Software Engineering",
  other: {
    // Geo tags: read by Bing and several directories, harmless elsewhere.
    "geo.region": "IN-DL",
    "geo.placename": "New Delhi",
    "geo.position": "28.6139;77.2090",
    ICBM: "28.6139, 77.2090",
    subject: "Product management portfolio: product ownership, design, UX and engineering",
    audience: "Recruiters, hiring managers, product leaders",
    rating: "general",
    "revisit-after": "7 days",
    designer: profile.name,
    owner: profile.name,
  },
  openGraph: {
    type: "website",
    siteName: `${profile.name} — Product Manager`,
    locale: "en_IN",
    url: siteUrl,
  },
  twitter: { card: "summary_large_image" },
  alternates: {
    canonical: "/",
    // The feed, declared so readers and aggregators discover it (2026-09-23).
    types: { "application/rss+xml": [{ url: "/feed.xml", title: `${profile.name} — essays and notes` }] },
  },
  robots: {
    index: true,
    follow: true,
    googleBot: { index: true, follow: true, "max-image-preview": "large", "max-snippet": -1 },
  },
};

export const viewport: Viewport = {
  themeColor: "#060810",
  colorScheme: "dark",
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" className={`${sans.variable} ${serif.variable}`}>
      {/* suppressHydrationWarning: browser extensions add attributes to <body>
          before React hydrates; that is not a mismatch we can fix. */}
      <body suppressHydrationWarning>
        <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: jsonLd(personJsonLd(), websiteJsonLd()) }} />
        {/* Remembers a click on Search made before the page's scripts are ready. */}
        <script dangerouslySetInnerHTML={{ __html: 'addEventListener("click",function(e){if(e.target.closest&&e.target.closest("[data-search]"))window.__search=1})' }} />
        <a className="skip-link" href="#main">
          Skip to content
        </a>
        <SiteHeader calendly={profile.calendly} work={work} />
        <CommandPaletteLoader />
        <main id="main">{children}</main>
        <NextStop />
        <Footer />
        <Juno />
        <Feel />
        <Analytics />
        <SpeedInsights />
        <ResumeTracker />
        <Telemetry />
      </body>
    </html>
  );
}
