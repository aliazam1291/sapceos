"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useState } from "react";
import { profile } from "@/content/profile";
import styles from "./MobileShell.module.scss";

/*
 * The app shell (2026-09-22). Ali: "the site is not at all mobile
 * responsive … same UI but it should look more like a mobile application."
 * Below 768px the page gets what an installed app has and a web page does
 * not: a slim top bar that names the screen, and a tab bar along the bottom
 * thumb-reach edge with the four places a recruiter actually goes plus the
 * full map. The floating command dock (Nav) is a desktop instrument and
 * steps aside at this width; the overview panel it opens is shared — the
 * Menu tab dispatches `space:overview` and Nav toggles it.
 *
 * The top bar's right end is the ship's berth: on a phone the one ship is
 * docked in the chrome like a status icon instead of flying across a single
 * full-width text column, which is the only air a phone has. It is a still
 * of the real model (2026-12-22): a live canvas for a 72px picture cost
 * every phone page a second and a half of blocked main thread.
 *
 * Tab icons are plain line symbols (house, briefcase, person, envelope) so
 * each tab says what it opens at a glance. The Menu glyph is a grid.
 */

// Plain line icons (2026-12-17): the 3D renders read as decoration at 28px
// on a phone, so each tab now shows the everyday symbol for what it opens.
const ICONS = {
  home: "M4 11.5 12 5l8 6.5V19a1 1 0 0 1-1 1h-4.5v-5h-5v5H5a1 1 0 0 1-1-1z",
  work: "M9 7V5.5A1.5 1.5 0 0 1 10.5 4h3A1.5 1.5 0 0 1 15 5.5V7M4 8.5A1.5 1.5 0 0 1 5.5 7h13A1.5 1.5 0 0 1 20 8.5v9a1.5 1.5 0 0 1-1.5 1.5h-13A1.5 1.5 0 0 1 4 17.5zM4 12.5h16",
  about: "M12 12a3.5 3.5 0 1 0 0-7 3.5 3.5 0 0 0 0 7zM5 20a7 7 0 0 1 14 0",
  contact: "M4 7.5A1.5 1.5 0 0 1 5.5 6h13A1.5 1.5 0 0 1 20 7.5v9a1.5 1.5 0 0 1-1.5 1.5h-13A1.5 1.5 0 0 1 4 16.5zM4.5 7l7.5 6 7.5-6",
} as const;

const TABS = [
  { href: "/", label: "Home", icon: ICONS.home },
  { href: "/missions", label: "Work", icon: ICONS.work },
  { href: "/about", label: "About", icon: ICONS.about },
  { href: "/contact", label: "Contact", icon: ICONS.contact },
] as const;

// What the top bar calls the screen you are on.
const SCREEN: [RegExp, string][] = [
  [/^\/$/, "Home"],
  [/^\/missions\/./, "Project"],
  [/^\/missions/, "Projects"],
  [/^\/field-notes\/./, "Case study"],
  [/^\/field-notes/, "Case studies"],
  [/^\/writing\/./, "Writing"],
  [/^\/writing/, "Writing"],
  [/^\/lab/, "Lab"],
  [/^\/studio/, "Studio"],
  // Short on purpose: the slot holds about seven characters.
  [/^\/smaak/, "Smaak"],
  [/^\/tools\/claude-skills-library\/./, "Skill"],
  [/^\/tools\/claude-skills-library/, "Skills"],
  [/^\/tools\/./, "Tool"],
  [/^\/tools/, "Tools"],
  [/^\/faq/, "FAQ"],
  [/^\/flight-data/, "Stats"],
  [/^\/dumbmoney/, "DumbMoney"],
  [/^\/decisions/, "How I decide"],
  [/^\/about/, "About"],
  [/^\/mission-history/, "Experience"],
  [/^\/contact/, "Contact"],
  [/^\/hire/, "For recruiters"],
  [/^\/galaxy/, "Galaxy"],
];

export default function MobileShell() {
  const pathname = usePathname() ?? "/";
  const [scrolled, setScrolled] = useState(false);
  const [overview, setOverview] = useState(false);

  useEffect(() => {
    let raf = 0;
    const read = () => {
      raf = 0;
      setScrolled((prev) => {
        const next = window.scrollY > 24;
        return next === prev ? prev : next;
      });
    };
    const onScroll = () => {
      if (!raf) raf = requestAnimationFrame(read);
    };
    read();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => {
      if (raf) cancelAnimationFrame(raf);
      window.removeEventListener("scroll", onScroll);
    };
  }, []);

  // Nav owns the overview; it reports its state on <html data-overview>.
  useEffect(() => {
    const html = document.documentElement;
    const sync = () => setOverview(html.hasAttribute("data-overview"));
    const mo = new MutationObserver(sync);
    mo.observe(html, { attributes: true, attributeFilter: ["data-overview"] });
    sync();
    return () => mo.disconnect();
  }, []);

  const screen = SCREEN.find(([re]) => re.test(pathname))?.[1] ?? "Home";
  const isActive = (href: string) => (href === "/" ? pathname === "/" : pathname === href || pathname.startsWith(`${href}/`));

  return (
    <>
      <div className={styles.appBar} data-scrolled={scrolled || undefined} role="banner">
        {/* The name starts with the visible "AAK" (WCAG 2.5.3). */}
        <Link href="/" className={styles.mark} aria-label={`AAK: ${profile.name}, home`}>
          AAK
          {/* On air: open to roles. The one red thing in the chrome. */}
          <i className={styles.onAir} aria-hidden="true" />
        </Link>
        <p className={styles.screen}>
          <span className={styles.screenName}>{screen}</span>
        </p>
        <button
          type="button"
          className={styles.search}
          onClick={() => window.dispatchEvent(new Event("space:palette"))}
          aria-label="Search — go anywhere"
        >
          <svg viewBox="0 0 20 20" width="18" height="18" aria-hidden="true">
            <circle cx="8.5" cy="8.5" r="5.5" fill="none" stroke="currentColor" strokeWidth="1.4" />
            <path d="M12.8 12.8 17 17" stroke="currentColor" strokeWidth="1.4" strokeLinecap="round" />
          </svg>
        </button>
        {/* The ship, docked: a still on phones (2026-12-22), the live one
            flies from 768px up (CompanionLoader). */}
        <span className={styles.berth} aria-hidden="true">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src="/icons/ship-docked.webp" width={72} height={27} alt="" decoding="async" className={styles.ship} />
        </span>
      </div>

      <nav className={styles.tabBar} aria-label="Primary (mobile)">
        {TABS.map((t) => (
          <Link key={t.href} href={t.href} className={styles.tab} aria-current={isActive(t.href) ? "page" : undefined} data-active={isActive(t.href) || undefined}>
            <svg viewBox="0 0 24 24" width={24} height={24} aria-hidden="true" className={styles.tabIcon}>
              <path d={t.icon} fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" />
            </svg>
            <span className={styles.tabLabel}>{t.label}</span>
          </Link>
        ))}
        <button
          type="button"
          className={styles.tab}
          data-active={overview || undefined}
          aria-expanded={overview}
          aria-controls="nav-overview"
          onClick={() => window.dispatchEvent(new Event("space:overview"))}
        >
          <span className={styles.tabGlyph} aria-hidden="true">
            <i />
            <i />
            <i />
            <i />
          </span>
          <span className={styles.tabLabel}>{overview ? "Close" : "Menu"}</span>
        </button>
      </nav>
    </>
  );
}
