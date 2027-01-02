"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { placeOf } from "@/content/places";
import { see } from "@/lib/seen";
import WorldMap from "./world/WorldMap";
import styles from "./SiteHeader.module.scss";

const items = [
  { href: "/missions", label: "Work" },
  { href: "/studio", label: "Design" },
  { href: "/tools", label: "Free tools" },
  { href: "/mission-history", label: "Experience" },
  { href: "/writing", label: "Writing" },
  { href: "/about", label: "About" },
  { href: "/fly", label: "Play" },
  { href: "/contact", label: "Contact" },
];

/**
 * The one header on every page: a name, plain links and search. It goes as the
 * reader scrolls down and comes back as soon as they scroll up. Its
 * last button opens the map (world/WorldMap.tsx), which is the menu on a phone.
 */
export default function SiteHeader({ calendly }: { calendly: string }) {
  const path = usePathname();
  const menu = useRef<HTMLDialogElement>(null);
  const [at, setAt] = useState<"top" | "up" | "down">("top");

  useEffect(() => {
    let last = scrollY;
    const read = () => {
      const y = scrollY;
      if (y < 24) setAt("top");
      else if (Math.abs(y - last) < 6) return;
      else setAt(y < last ? "up" : "down");
      last = y;
    };
    // Reloaded part-way down a page, it shows, on a solid ground.
    if (last >= 24) setAt("up");
    addEventListener("scroll", read, { passive: true });
    return () => removeEventListener("scroll", read);
  }, []);
  useEffect(() => {
    menu.current?.close();
    const here = placeOf(path);
    if (here) see(here.href);
  }, [path]);
  // Anything else that sticks to the top makes room for it (ReportNav).
  useEffect(() => document.documentElement.style.setProperty("--header", at === "up" ? "84px" : "0px"), [at]);

  const links = () =>
    items.map((n) => (
      <Link key={n.href} href={n.href} className={styles.link} aria-current={path === n.href ? "page" : path.startsWith(`${n.href}/`) ? "true" : undefined}>
        {n.label}
      </Link>
    ));
  // A soft light slides to the link under the pointer, and goes home after.
  const glide = (e: React.PointerEvent<HTMLElement>) => {
    const a = (e.target as Element).closest("a"), nav = e.currentTarget;
    if (!a) return;
    nav.style.setProperty("--x", `${a.offsetLeft}px`);
    nav.style.setProperty("--w", `${a.offsetWidth}px`);
  };

  return (
    <header className={styles.header} data-at={at}>
      <div className={styles.bar}>
        <Link href="/" className={styles.name}>
          Ali Azam Kazmi
        </Link>
        <nav className={styles.nav} aria-label="Main" onPointerOver={glide}>
          {links()}
        </nav>
        <button type="button" data-search className={styles.search} aria-keyshortcuts="Control+K Meta+K" onClick={() => window.dispatchEvent(new Event("site:search"))}>
          <svg aria-hidden="true" viewBox="0 0 16 16" width="15" height="15" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round">
            <circle cx="7" cy="7" r="4.6" />
            <path d="M10.6 10.6 14 14" />
          </svg>
          <span>Search</span>
        </button>
        <button type="button" aria-haspopup="dialog" className={`${styles.search} ${styles.juno}`} onClick={() => window.dispatchEvent(new Event("site:juno"))}>
          Juno
        </button>
        <a href={calendly} target="_blank" rel="noreferrer" className={styles.call}>
          Book a call
        </a>
        <button type="button" className={`${styles.search} ${styles.open}`} aria-haspopup="dialog" onClick={() => menu.current!.showModal()}>
          <span>Map</span>
          <span>Menu</span>
        </button>
      </div>
      <WorldMap dialog={menu} calendly={calendly} />
    </header>
  );
}
