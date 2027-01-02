"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useRef, useState, type RefObject } from "react";
import { placeOf, places } from "@/content/places";
import { useSeen } from "@/lib/seen";
import Globe, { type GlobeHandle } from "./Globe";
import styles from "./world.module.scss";

/** The menu on every page: the links in large type, and the planet they live on. */
export default function WorldMap({ dialog, calendly }: { dialog: RefObject<HTMLDialogElement | null>; calendly: string }) {
  const path = usePathname(), seen = useSeen(), globe = useRef<GlobeHandle>(null);
  const [open, setOpen] = useState(false), [on, setOn] = useState<string | null>(null);
  const here = placeOf(path)?.href, close = () => dialog.current?.close();

  useEffect(() => {
    const d = dialog.current!, look = new MutationObserver(() => setOpen(d.open));
    look.observe(d, { attributes: true, attributeFilter: ["open"] });
    return () => look.disconnect();
  }, [dialog]);
  useEffect(() => {
    document.documentElement.style.overflow = open ? "hidden" : "";
  }, [open]);

  const left = places.length - seen.length;
  return (
    <dialog ref={dialog} className={styles.map} aria-label="Menu">
      <header>
        <p role="status">
          <b>
            {seen.length} of {places.length}
          </b>{" "}
          {left ? "places seen" : "places seen. Your jet is gold now."}
        </p>
        <button type="button" onClick={close}>
          Close
        </button>
      </header>
      <div className={styles.split}>
        <nav aria-label="Menu">
          <ol>
            {places.map((p) => (
              <li key={p.href} data-seen={seen.includes(p.href) || undefined} data-on={on === p.href || undefined}>
                <Link
                  href={p.href}
                  aria-current={p.href === here ? "page" : undefined}
                  onPointerEnter={(e) => e.pointerType === "mouse" && globe.current?.point(p.href)}
                  onPointerLeave={() => globe.current?.point(null)}
                  onFocus={(e) => e.currentTarget.matches(":focus-visible") && globe.current?.point(p.href)}
                  onClick={(e) => {
                    if (e.metaKey || e.ctrlKey || e.shiftKey) return;
                    if (innerWidth > 900 && globe.current?.go(p.href)) e.preventDefault();
                    else close();
                  }}
                >
                  {p.label}
                  <span>{p.say}</span>
                </Link>
              </li>
            ))}
          </ol>
          <p>
            <a href="/Ali_Azam_Kazmi_.pdf" target="_blank" rel="noreferrer">
              Résumé (PDF)
            </a>
            <a href={calendly} target="_blank" rel="noreferrer">
              Book a call
            </a>
          </p>
        </nav>
        {open ? <Globe ref={globe} onPoint={setOn} onLand={close} still /> : null}
      </div>
    </dialog>
  );
}
