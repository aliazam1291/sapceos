import type { NextConfig } from "next";
import { siteUrl } from "./src/lib/site";

/*
 * One host (2026-10-24). The site has lived at aliazamkazmi.vercel.app; a
 * custom domain is the move that lets it build authority of its own. When
 * one is added in Vercel, VERCEL_PROJECT_PRODUCTION_URL (and so siteUrl,
 * every canonical and the sitemap) switches to it on the next build, and
 * this sends the old address there in one permanent hop so links and
 * signals collected on it are not split across two hosts. A no-op until
 * then: siteUrl's host IS the vercel.app host.
 */
const VERCEL_HOST = "aliazamkazmi.vercel.app";
const canonicalHost = new URL(siteUrl).host;
const hostRedirect =
  canonicalHost === VERCEL_HOST
    ? []
    : [{ source: "/:path*", has: [{ type: "host" as const, value: VERCEL_HOST }], destination: `${siteUrl}/:path*`, permanent: true }];

const nextConfig: NextConfig = {
  // Lets a production build run to its own directory while `next dev` keeps
  // serving from .next, so verifying a build never interrupts the dev server.
  distDir: process.env.BUILD_DIR || ".next",
  // SOURCEMAPS=1 for profiling builds only (tools/startup-profile.mjs).
  productionBrowserSourceMaps: process.env.SOURCEMAPS === "1",

  // A 512 step (2026-11-20): the hero avatar and the Building previews draw
  // at ~500 px on a desktop, and the next size up was 640 — PageSpeed's
  // "improve image delivery" counted 75 KiB of extra pixels.
  images: { imageSizes: [16, 32, 48, 64, 96, 128, 256, 384, 512] },

  // This repo's CLAUDE.md is hand-written; Next must not regenerate over it.
  agentRules: false,

  // `experimental.inlineCss` was tried here (2026-09-19) to remove the four
  // render-blocking stylesheet requests and rejected: Next also serialises
  // the inlined CSS into the RSC flight payload (twice), so /missions went
  // from 29 KiB to 119 KiB gzipped and mobile FCP from 1.2 s to 4.5 s.
  // Four small stylesheets are the cheaper side of that trade.

  /*
   * Security headers (2026-09-23). Ali: "we need to protect the website
   * too." What is actually protectable on a public static site: stop other
   * people framing it, stop the browser guessing content types, stop
   * referrers leaking full URLs, keep the browser on HTTPS, turn off device
   * APIs this site never uses, and constrain where scripts, styles and
   * connections may come from.
   *
   * The CSP allows 'unsafe-inline' for scripts and styles, which is not
   * theatre-free but is the honest trade here: Next's hydration bootstrap
   * and every JSON-LD block are inline, React writes inline styles for the
   * ship and the bars, and the nonce alternative forces every route to
   * render dynamically — which would cost the static delivery the whole
   * site is built around. What it still buys: no third-party script origin
   * can execute, no external form target, no data: iframes and no remote
   * ones except Spotify's player (the radio, 2026-11-01), and connections
   * are limited to this origin and Vercel's telemetry.
   */
  async headers() {
    const csp = [
      "default-src 'self'",
      `script-src 'self' 'unsafe-inline'${process.env.NODE_ENV === "development" ? " 'unsafe-eval'" : ""} https://va.vercel-scripts.com https://vitals.vercel-insights.com`, // React's dev tools need eval
      "style-src 'self' 'unsafe-inline'",
      "img-src 'self' data: blob:",
      "font-src 'self' data:",
      "connect-src 'self' https://va.vercel-scripts.com https://vitals.vercel-insights.com",
      "frame-src 'none'",
      "worker-src 'self' blob:",
      "manifest-src 'self'",
      "object-src 'none'",
      "base-uri 'self'",
      "form-action 'self'",
      "frame-ancestors 'none'",
      "upgrade-insecure-requests",
    ].join("; ");
    return [
      {
        source: "/:path*",
        headers: [
          { key: "Content-Security-Policy", value: csp },
          { key: "X-Content-Type-Options", value: "nosniff" },
          { key: "X-Frame-Options", value: "DENY" },
          { key: "Referrer-Policy", value: "strict-origin-when-cross-origin" },
          { key: "Permissions-Policy", value: "camera=(), microphone=(), geolocation=(), interest-cohort=()" },
          { key: "Strict-Transport-Security", value: "max-age=63072000; includeSubDomains; preload" },
          { key: "X-DNS-Prefetch-Control", value: "on" },
        ],
      },
    ];
  },

  // Preserve SEO equity from the pre-Space-OS URL structure.
  async redirects() {
    return [
      ...hostRedirect,
      // Index pages only. Slugs under /work, /case-studies, /projects and
      // /blog are looked up by app/<old>/[slug]/route.ts (lib/legacy.ts):
      // the blanket /missions/:slug rule sent case studies and essays to a
      // 404, including the one old URL Google still has indexed (2026-10-02).
      { source: "/work", destination: "/missions", permanent: true },
      { source: "/case-studies", destination: "/field-notes", permanent: true },
      { source: "/blog", destination: "/writing", permanent: true },
      // The URLs people guess (and an external SEO audit proposed), mapped
      // onto the places that exist (2026-09-20).
      { source: "/projects", destination: "/missions", permanent: true },
      { source: "/experience", destination: "/mission-history", permanent: true },
      { source: "/resume", destination: "/Ali_Azam_Kazmi_.pdf", permanent: false },
      { source: "/cv", destination: "/Ali_Azam_Kazmi_.pdf", permanent: false },
      // /smaak is a real page now (2026-09-26) — the studio's own, branded.
      // Its redirect to /studio had to go or it would have shadowed the
      // route entirely; only the hyphenated spelling still redirects, and
      // it now points at the new page rather than the deck.
      { source: "/smaak-ux", destination: "/smaak", permanent: true },
      // The maps case study was taken down on 2026-12-16 (Ali: no maps or
      // logistics writing); anyone with the shared link lands on Writing.
      { source: "/writing/ai-maps-indian-addresses", destination: "/writing", permanent: false },
    ];
  },
};

export default nextConfig;
