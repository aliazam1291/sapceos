"use client";

import Image from "next/image";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { placeOf } from "@/content/places";
import { see } from "@/lib/seen";
import WorldMap from "./world/WorldMap";
import styles from "./SiteHeader.module.scss";

/** Five at most. Every other page is in the map. */
const items = [
  { href: "/missions", label: "Work", also: ["/field-notes", "/dumbmoney", "/lab", "/galaxy"] },
  { href: "/studio", label: "Design", also: ["/smaak", "/play"] },
  { href: "/writing", label: "Writing", also: ["/decisions"] },
  { href: "/about", label: "About", also: ["/mission-history", "/flight-data"] },
  { href: "/fly", label: "Play", also: [] },
];
const RESUME = "/Ali_Azam_Kazmi_.pdf";
export type WorkCard = { href: string; name: string; value: string; label: string; img: string };

const Jet = () => (
  <svg aria-hidden="true" viewBox="0 0 24 24" width="18" height="18" fill="currentColor" className={styles.jet}>
    <path d="M12 1.5 14.2 8l7.3 6.2v2.3l-7.3-2.2-.5 4.2 2.8 2v1.7L12 21.2l-4.5 1v-1.7l2.8-2-.5-4.2-7.3 2.2v-2.3L9.8 8Z" />
  </svg>
);
const icons: Record<string, React.ReactNode> = {
  "/missions": <path d="M3 8h18v11H3zM8.5 8V5h7v3M3 13h18" />,
  "/studio": <path d="m4 20 1-4.5L16.5 4 20 7.5 8.5 19 4 20ZM14 6.500l3.500 3.500" />,
};

/**
 * The one header on every page: a name, five plain links, search and the
 * résumé. It goes as the reader scrolls down and comes back as soon as they
 * scroll up. The Map button opens world/WorldMap.tsx, which has every page. On
 * a phone the links sit in a bar at the bottom, where a thumb reaches.
 */
export default function SiteHeader({ calendly, work }: { calendly: string; work: WorkCard[] }) {
  const path = usePathname();
  const menu = useRef<HTMLDialogElement>(null), nav = useRef<HTMLElement>(null), timer = useRef<ReturnType<typeof setTimeout>>(undefined);
  const [at, setAt] = useState<"top" | "up" | "down">("top");
  const [peek, setPeek] = useState(false);

  useEffect(() => {
    let last = scrollY;
    const read = () => {
      const y = scrollY;
      if (y < 24) setAt("top");
      else if (Math.abs(y - last) < 6) return;
      else setAt(y < last ? "up" : "down");
      if (Math.abs(y - last) > 40) setPeek(false);
      last = y;
    };
    // Reloaded part-way down a page, it shows, on a solid ground.
    if (last >= 24) setAt("up");
    addEventListener("scroll", read, { passive: true });
    return () => removeEventListener("scroll", read);
  }, []);
  useEffect(() => {
    menu.current?.close();
    setPeek(false);
    const here = placeOf(path);
    if (here) see(here.href);
  }, [path]);
  // Anything else that sticks to the top makes room for it (ReportNav).
  useEffect(() => document.documentElement.style.setProperty("--header", at === "up" ? "84px" : "0px"), [at]);

  const is = (n: (typeof items)[number]) => path === n.href || path.startsWith(`${n.href}/`) || n.also.some((a) => path === a || path.startsWith(`${a}/`));
  // The marker rests on the page you are on, and slides to the next one.
  useEffect(() => {
    const place = () => {
      const a = nav.current?.querySelector<HTMLElement>("[aria-current]");
      // Under the word, not its padding.
      const c = a && getComputedStyle(a), left = a ? a.closest<HTMLElement>("[data-link]")!.offsetLeft + parseFloat(c!.paddingLeft) : 0;
      nav.current?.style.setProperty("--at", `${left}px`);
      nav.current?.style.setProperty("--wide", `${a ? a.offsetWidth - parseFloat(c!.paddingLeft) - parseFloat(c!.paddingRight) : 0}`);
    };
    place();
    document.fonts?.ready.then(place);
    addEventListener("resize", place);
    return () => removeEventListener("resize", place);
  }, [path]);
  // A soft light slides to the link under the pointer, and goes home after.
  const glide = (e: React.PointerEvent<HTMLElement>) => {
    const a = (e.target as Element).closest<HTMLElement>("[data-link]");
    if (!a) return;
    e.currentTarget.style.setProperty("--x", `${a.offsetLeft}px`);
    e.currentTarget.style.setProperty("--w", `${a.offsetWidth}px`);
  };
  const soon = (on: boolean) => (e: React.PointerEvent) => {
    if (e.pointerType !== "mouse") return;
    clearTimeout(timer.current);
    timer.current = setTimeout(() => setPeek(on), on ? 120 : 220);
  };
  const current = (n: (typeof items)[number]) => (path === n.href ? "page" : is(n) ? "true" : undefined) as "page" | "true" | undefined;
  const juno = () => window.dispatchEvent(new Event("site:juno"));

  return (
    <>
      <header
        className={styles.header}
        data-at={at}
        data-peek={peek || undefined}
        onKeyDown={(e) => {
          if (e.key !== "Escape" || !peek) return;
          setPeek(false);
          nav.current?.querySelector("button")?.focus();
        }}
        onBlur={(e) => !e.currentTarget.contains(e.relatedTarget) && e.relatedTarget && setPeek(false)}
      >
        <div className={styles.bar}>
          <Link href="/" className={styles.name}>
            Ali Azam Kazmi
          </Link>
          <nav ref={nav} className={styles.nav} aria-label="Main" onPointerOver={glide}>
            {items.map((n) =>
              n.href === "/missions" ? (
                <span key={n.href} data-link className={styles.pair} onPointerEnter={soon(true)} onPointerLeave={soon(false)}>
                  <Link href={n.href} className={styles.link} aria-current={current(n)}>
                    {n.label}
                  </Link>
                  <button type="button" aria-label="Show the work" aria-expanded={peek} aria-controls="work-peek" onClick={() => setPeek((p) => !p)}>
                    <svg aria-hidden="true" viewBox="0 0 12 12" width="12" height="12" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
                      <path d="m2.500 4.500 3.500 3.500 3.500-3.500" />
                    </svg>
                  </button>
                </span>
              ) : (
                <Link key={n.href} data-link href={n.href} className={styles.link} aria-current={current(n)}>
                  {n.href === "/fly" ? <Jet /> : null}
                  {n.label}
                </Link>
              ),
            )}
          </nav>
          <button type="button" data-search className={styles.search} aria-keyshortcuts="Control+K Meta+K" onClick={() => window.dispatchEvent(new Event("site:search"))}>
            <svg aria-hidden="true" viewBox="0 0 16 16" width="15" height="15" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round">
              <circle cx="7" cy="7" r="4.6" />
              <path d="M10.6 10.6 14 14" />
            </svg>
            <span>Search</span>
          </button>
          <button type="button" className={`${styles.search} ${styles.map}`} aria-haspopup="dialog" onClick={() => menu.current!.showModal()}>
            Map
          </button>
          <a href={RESUME} target="_blank" rel="noreferrer" className={styles.call}>
            Résumé
          </a>
          <span aria-hidden="true" className={styles.read} />
        </div>
        <div id="work-peek" className={styles.peek} hidden={!peek} onPointerEnter={soon(true)} onPointerLeave={soon(false)}>
          <ul>
            {work.map((w) => (
              <li key={w.href}>
                <Link href={w.href} onClick={() => setPeek(false)}>
                  <Image src={w.img} alt="" width={800} height={530} sizes="280px" />
                  <b>{w.name}</b>
                  <span>
                    <strong>{w.value}</strong> {w.label}
                  </span>
                </Link>
              </li>
            ))}
          </ul>
          <p>
            <Link href="/missions">All projects</Link>
            <Link href="/field-notes">Case studies</Link>
            <Link href="/lab">Experiments</Link>
          </p>
        </div>
      </header>
      {path === "/fly" ? null : (
        <nav className={styles.thumb} aria-label="Quick links">
          {items.slice(0, 2).map((n) => (
            <Link key={n.href} href={n.href} aria-current={current(n)}>
              <svg aria-hidden="true" viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinejoin="round" strokeLinecap="round">
                {icons[n.href]}
              </svg>
              {n.label}
            </Link>
          ))}
          <button type="button" aria-haspopup="dialog" onClick={juno}>
            <span aria-hidden="true" className={styles.orb} />
            Juno
          </button>
          <Link href="/fly">
            <Jet />
            Play
          </Link>
          <button type="button" aria-haspopup="dialog" onClick={() => menu.current!.showModal()}>
            <svg aria-hidden="true" viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round">
              <path d="M4 7h16M4 12h16M4 17h10" />
            </svg>
            Menu
          </button>
        </nav>
      )}
      <WorldMap dialog={menu} calendly={calendly} />
    </>
  );
}
