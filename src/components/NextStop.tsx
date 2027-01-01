"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import s from "./NextStop.module.scss";

/** One route through the site, so every page ends by pointing at the next. */
const route = [
  { href: "/missions", label: "Projects" },
  { href: "/field-notes", label: "Case studies" },
  { href: "/studio", label: "Design work" },
  { href: "/tools", label: "Free tools" },
  { href: "/writing", label: "Writing" },
  { href: "/about", label: "About me" },
  { href: "/hire", label: "For recruiters" },
  { href: "/contact", label: "Contact" },
];
const beside: Record<string, string> = { "/dumbmoney": "/missions", "/lab": "/missions", "/smaak": "/studio", "/play": "/studio", "/galaxy": "/missions", "/decisions": "/writing", "/mission-history": "/about", "/flight-data": "/about", "/faq": "/hire" };

export default function NextStop() {
  const path = usePathname();
  const host = useRef<HTMLElement>(null);
  const first = useRef(true);
  const [there, setThere] = useState(false);

  // The next page comes up out of the same night instead of cutting to it.
  useEffect(() => {
    if (first.current) first.current = false;
    else if (!matchMedia("(prefers-reduced-motion: reduce)").matches) document.getElementById("main")?.animate([{ opacity: 0 }, { opacity: 1 }], { duration: 450, easing: "ease-out" });
  }, [path]);

  useEffect(() => {
    if (!host.current) return;
    const seen = new IntersectionObserver(([e]) => setThere(e.isIntersecting), { rootMargin: "0px 0px -15% 0px" });
    seen.observe(host.current);
    return () => seen.disconnect();
  }, [path]);

  const root = `/${path.split("/")[1]}`;
  if (root === "/" || root === "/contact") return null;
  const next = route[route.findIndex((r) => r.href === (beside[root] ?? root)) + 1];
  return (
    <nav ref={host} aria-label="Next page" className={s.stop} data-there={there || undefined}>
      <Link href={next.href} className={s.link}>
        <span className={s.words}>
          Next stop: <em>{next.label}</em>
        </span>
        <span aria-hidden="true" className={s.road}>
          <span className={s.drive}>
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src="/play/car-top.webp" alt="" width={220} height={480} loading="lazy" className={s.car} />
          </span>
        </span>
      </Link>
    </nav>
  );
}
