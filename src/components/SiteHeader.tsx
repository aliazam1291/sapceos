"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import styles from "./SiteHeader.module.scss";

const items = [
  { href: "/missions", label: "Work" },
  { href: "/studio", label: "Design", wide: true },
  { href: "/tools", label: "Free tools" },
  { href: "/mission-history", label: "Experience", wide: true },
  { href: "/writing", label: "Writing" },
  { href: "/about", label: "About", wide: true },
  { href: "/contact", label: "Contact" },
];

/** The one header on every page: a name, plain links and search. */
export default function SiteHeader() {
  const path = usePathname();
  return (
    <header className={styles.header}>
      <Link href="/" className={styles.name}>
        Ali Azam Kazmi
      </Link>
      <nav className={styles.nav} aria-label="Main">
        {items.map((n) => (
          <Link
            key={n.href}
            href={n.href}
            className={styles.link}
            data-wide={n.wide || undefined}
            aria-current={path === n.href ? "page" : path.startsWith(`${n.href}/`) ? "true" : undefined}
          >
            {n.label}
          </Link>
        ))}
      </nav>
      <button type="button" data-search className={styles.search} aria-keyshortcuts="Control+K Meta+K" onClick={() => window.dispatchEvent(new Event("site:search"))}>
        Search
      </button>
    </header>
  );
}
