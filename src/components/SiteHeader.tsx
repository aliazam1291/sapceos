"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useRef, useState } from "react";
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
 * reader scrolls down and comes back as soon as they scroll up. On a phone the
 * links open as a full screen.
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
  useEffect(() => menu.current?.close(), [path]);
  // Anything else that sticks to the top makes room for it (ReportNav).
  useEffect(() => document.documentElement.style.setProperty("--header", at === "up" ? "69px" : "0px"), [at]);

  const links = (onClick?: () => void) =>
    items.map((n) => (
      <Link key={n.href} href={n.href} onClick={onClick} className={styles.link} aria-current={path === n.href ? "page" : path.startsWith(`${n.href}/`) ? "true" : undefined}>
        {n.label}
      </Link>
    ));
  const close = () => menu.current!.close();

  return (
    <header className={styles.header} data-at={at}>
      <Link href="/" className={styles.name}>
        Ali Azam Kazmi
      </Link>
      <nav className={styles.nav} aria-label="Main">
        {links()}
      </nav>
      <button type="button" data-search className={styles.search} aria-keyshortcuts="Control+K Meta+K" onClick={() => window.dispatchEvent(new Event("site:search"))}>
        Search
      </button>
      <button type="button" className={`${styles.search} ${styles.open}`} aria-haspopup="dialog" onClick={() => menu.current!.showModal()}>
        Menu
      </button>
      <dialog ref={menu} className={styles.menu} aria-label="Menu">
        <button type="button" className={`${styles.search} ${styles.close}`} onClick={close}>
          Close
        </button>
        <nav aria-label="Menu">{links(close)}</nav>
        <p>
          <a href="/Ali_Azam_Kazmi_.pdf" target="_blank" rel="noreferrer">
            Résumé (PDF)
          </a>
          <a href={calendly} target="_blank" rel="noreferrer">
            Book a call
          </a>
        </p>
      </dialog>
    </header>
  );
}
