import type { Metadata, Viewport } from "next";
import { Geist, Geist_Mono } from "next/font/google";
import Nav from "@/components/Nav";
import MobileShell from "@/components/MobileShell";
import SectionGuide from "@/components/SectionGuide";
import Footer from "@/components/Footer";
import MotionProvider from "@/components/MotionProvider";
import SmoothScroll from "@/components/SmoothScroll";
import Atmosphere from "@/components/Atmosphere";
import DeepSpace from "@/components/space/DeepSpace";
import CometCursor from "@/components/space/CometCursor";
import WarpOnNavigate from "@/components/space/WarpOnNavigate";
import CompanionLoader from "@/components/space/CompanionLoader";
import BootScreen from "@/components/BootScreen";
import { dossier } from "@/content/portfolio";
import Transition from "@/components/Transition";
import CommandPaletteLoader from "@/components/CommandPaletteLoader";
import SoundSystem from "@/components/SoundSystem";
import Radio from "@/components/Radio";
import { profile } from "@/content/profile";
import { siteUrl } from "@/lib/site";
import { jsonLd, personJsonLd, websiteJsonLd } from "@/lib/seo";
import { allKeywords } from "@/lib/keywords";
import { Analytics } from "@vercel/analytics/next";
import ResumeTracker from "@/components/ResumeTracker";
import Telemetry from "@/components/Telemetry";
import { SpeedInsights } from "@vercel/speed-insights/next";
import "@/styles/tailwind.css";
import "@/styles/globals.scss";

const sans = Geist({ subsets: ["latin"], variable: "--font-geist-sans", display: "swap" });
const mono = Geist_Mono({ subsets: ["latin"], variable: "--font-geist-mono", display: "swap" });

export const metadata: Metadata = {
  metadataBase: new URL(siteUrl),
  // Installable (2026-09-22): the phone shell is an app shell, so the site
  // can go on a home screen as one — standalone, the ship as its icon.
  manifest: "/manifest.webmanifest",
  appleWebApp: { capable: true, statusBarStyle: "black-translucent", title: "Ali Azam Kazmi" },
  title: {
    default: `${profile.name} — Product Manager Portfolio · New Delhi`,
    template: `%s — ${profile.name}`,
  },
  description:
    // Leads with the substance, not the job search (external SEO audit,
    // 2026-09-20): what was built, for whom, and the venture.
    "Product manager who designs and builds: products used by 6,500+ people, including self-serve billing with 4× collections and 80% less manual work. Founder of DumbMoney. Open to APM and PM roles.",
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
  themeColor: "#060606",
  colorScheme: "dark",
  // The app shell draws into the notch and home-indicator areas itself
  // (safe-area insets on both bars).
  viewportFit: "cover",
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" className={`${sans.variable} ${mono.variable}`}>
      {/* suppressHydrationWarning: browser extensions (ColorZilla's
          `cz-shortcut-listen`, Grammarly, etc.) add attributes to <body>
          before React hydrates. That is not a mismatch we can fix. */}
      <body suppressHydrationWarning>
        {/* Who this is and what this site is, for machines. */}
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: jsonLd(personJsonLd(), websiteJsonLd()) }}
        />
        {/*
         * Reveal-on-scroll content must survive the script never arriving.
         *
         * The obvious fix — an inline script that flags the document before
         * first paint — mutated `<html>` before React hydrated, and React
         * reported an attribute mismatch on every single route. A <noscript>
         * override is server-rendered, so there is nothing for hydration to
         * disagree with: browsers with JS ignore it entirely, browsers without
         * it apply the rule and read the page.
         */}
        <noscript>
          <style
            dangerouslySetInnerHTML={{
              __html:
                "[data-reveal]{opacity:1!important;transform:none!important}[data-nojs]{display:grid!important}",
            }}
          />
        </noscript>
        <a className="skip-link" href="#main">
          Skip to content
        </a>
        {/* 2026-12-17 (Ali: "where did the galaxy go? ... can we keep
            it?"): the space touches are back, kept out of a recruiter's way.
            The launch plays only on request (?launch), sound and the radio
            stay off until switched on, and the cursor and the ship skip
            touch screens and reduced motion. */}
        <BootScreen dossier={dossier()} />
        <MotionProvider />
        {/* The room tone and the ship's engines. Opt-in; see SoundToggle. */}
        <SoundSystem />
        {/* Back in Black, through Spotify's own player. Mounts on request. */}
        <Radio />
        <SmoothScroll />
        <DeepSpace />
        <CometCursor />
        <WarpOnNavigate />
        {/* The ship that travels with you, every route. Loaded after first paint. */}
        <CompanionLoader />
        <Atmosphere />
        <Transition />
        <Nav />
        <MobileShell />
        {/* Mission control: ⌘K, every destination from one field. */}
        <CommandPaletteLoader />
        <SectionGuide />
        <main id="main">{children}</main>
        <Footer />
        {/* Vercel Analytics + Speed Insights (2026-09-20, Ali: "so that I see my
            visits"). Both no-op outside a Vercel deployment; neither sets a
            cookie, so the footer line still holds. */}
        <Analytics />
        <SpeedInsights />
        <ResumeTracker />
        <Telemetry />
      </body>
    </html>
  );
}
