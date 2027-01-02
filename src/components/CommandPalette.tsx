"use client";

import { useRouter } from "next/navigation";
import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { missions } from "@/content/missions";
import { fieldNotes } from "@/content/field-notes";
import { labEntries } from "@/content/lab";
import { studioPieces, studioKindLabel } from "@/content/studio";
import { links, profile } from "@/content/profile";
import { track } from "@vercel/analytics";
import styles from "./CommandPalette.module.scss";

/**
 * Site search. The header's button, Ctrl+K or "/" opens it: pages, projects,
 * case studies, design work and contact links in one list. A modal dialog
 * holding a combobox over a listbox; focus goes back where it was on close.
 */

type Kind = "page" | "mission" | "note" | "studio" | "lab" | "channel";
type Entry = {
  id: string;
  kind: Kind;
  label: string;
  meta?: string;
  href: string;
  external?: boolean;
  /** Extra words the match may hit that are not shown. */
  keywords?: string;
};

const KIND_LABEL: Record<Kind, string> = {
  page: "Pages",
  mission: "Projects",
  note: "Case studies",
  studio: "Design work",
  lab: "Experiments",
  channel: "Contact and links",
};
const KIND_ORDER: Kind[] = ["page", "mission", "note", "studio", "lab", "channel"];
function buildEntries(): Entry[] {
  const pages: Entry[] = [
    { id: "/", label: "Home", href: "/", keywords: "start" },
    { id: "/missions", label: "Projects", meta: "Problems, results and what I owned", href: "/missions", keywords: "work products portfolio missions" },
    { id: "/field-notes", label: "Case studies", meta: "My products, AI products and other apps", href: "/field-notes", keywords: "field notes teardown analysis" },
    { id: "/studio", label: "Design work", meta: "Brands, websites, product screens", href: "/studio", keywords: "studio freelance brand clients behance figma" },
    { id: "/mission-history", label: "Experience", meta: "Every role, in order", href: "/mission-history", keywords: "resume cv career jobs" },
    { id: "/writing", label: "Writing", meta: "Guides and essays", href: "/writing", keywords: "blog medium articles posts" },
    { id: "/about", label: "About", href: "/about", keywords: "bio profile who" },
    { id: "/fly", label: "Clear the sky", meta: "Fly through the work in a jet", href: "/fly", keywords: "game play fighter jet plane fly juno ai" },
    { id: "/hire", label: "For recruiters", meta: "The short version", href: "/hire", keywords: "hire hr brief product manager resume cv job" },
    { id: "/decisions", label: "How I decide", meta: "Seven decisions and their evidence", href: "/decisions", keywords: "principles judgement flight rules" },
    { id: "/dumbmoney", label: "DumbMoney", meta: "My company", href: "/dumbmoney", keywords: "startup coupon deals founder cpo" },
    { id: "/smaak", label: "Smaak.ux", meta: "My design studio", href: "/smaak", keywords: "freelance branding logo website" },
    { id: "/tools", label: "Free tools", meta: "For Claude Code and product work", href: "/tools", keywords: "claude md skill mcp generator rice user story sprint capacity calculator skillstack" },
    { id: "/lab", label: "Experiments", meta: "Open source and side projects", href: "/lab", keywords: "lab" },
    { id: "/faq", label: "Questions", meta: "Common questions, answered", href: "/faq", keywords: "faq hire availability" },
    { id: "/flight-data", label: "The site in numbers", href: "/flight-data", keywords: "analytics stats data metrics" },
    { id: "/galaxy", label: "The old galaxy, in 3D", href: "/galaxy", keywords: "space map explore" },
    { id: "/contact", label: "Contact", href: "/contact", keywords: "email message talk" },
  ].map((p) => ({ ...p, kind: "page" }));
  const ms: Entry[] = missions.map((m) => ({
    id: `m:${m.slug}`,
    kind: "mission",
    label: m.title,
    meta: `${m.org} · ${m.status === "active" ? "in progress" : "shipped"}`,
    href: `/missions/${m.slug}`,
    keywords: [m.premise, ...(m.stack ?? [])].join(" "),
  }));
  const notes: Entry[] = fieldNotes.map((n) => ({
    id: `n:${n.slug}`,
    kind: "note",
    label: n.title,
    meta: n.kind.replace(/-/g, " "),
    href: `/field-notes/${n.slug}`,
    keywords: n.premise,
  }));
  const studioEntries: Entry[] = studioPieces.map((p) => ({
    id: `s:${p.slug}`,
    kind: "studio",
    label: p.title,
    meta: `${studioKindLabel[p.kind]} · ${p.status}`,
    href: "/studio",
    keywords: [p.brief, p.client ?? "", "smaak freelance design"].join(" "),
  }));
  const lab: Entry[] = labEntries.map((e, i) => ({
    id: `l:${i}`,
    kind: "lab",
    label: e.title,
    meta: e.status.replace(/-/g, " "),
    href: "/lab",
    keywords: [e.premise, ...e.stack].join(" "),
  }));
  const channel: Entry[] = [
    { id: "c:resume", kind: "channel", label: "Résumé (PDF)", meta: "Opens in a new tab", href: "/Ali_Azam_Kazmi_.pdf", external: true, keywords: "cv download paper" },
    { id: "c:email", kind: "channel", label: "Send a message", meta: profile.email, href: `mailto:${profile.email}`, external: true, keywords: "email mail write" },
    { id: "c:slot", kind: "channel", label: "Book a slot", meta: "Calendly", href: profile.calendly, external: true, keywords: "call meeting calendar schedule" },
    ...links.map((l) => ({ id: `c:${l.href}`, kind: "channel" as Kind, label: l.label, meta: l.href.replace(/^https?:\/\//, ""), href: l.href, external: true })),
  ];
  return [...pages, ...ms, ...notes, ...studioEntries, ...lab, ...channel];
}

/**
 * Match score: exact prefix on the label wins, then a substring in the
 * label, then a substring in meta/keywords, then a subsequence (the letters
 * in order, "vsh" for Vahan Shakti). Zero means no match.
 */
function score(entry: Entry, q: string): number {
  if (!q) return 1;
  const label = entry.label.toLowerCase();
  const hay = `${label} ${entry.meta ?? ""} ${entry.keywords ?? ""}`.toLowerCase();
  if (label.startsWith(q)) return 100 - label.length * 0.1;
  if (label.includes(q)) return 80 - label.indexOf(q) * 0.5;
  const words = q.split(/\s+/).filter(Boolean);
  if (words.length > 1 && words.every((w) => hay.includes(w))) return 60;
  if (hay.includes(q)) return 50;
  let i = 0;
  for (const ch of label) if (ch === q[i]) i++;
  if (i === q.length) return 20 - label.length * 0.05;
  return 0;
}

export default function CommandPalette({ initialOpen = false }: { initialOpen?: boolean }) {
  const router = useRouter();
  // Mounted on demand by CommandPaletteLoader; `initialOpen` carries the
  // keystroke or click that caused the load.
  const [open, setOpen] = useState(initialOpen);
  const [q, setQ] = useState("");
  const [active, setActive] = useState(0);
  const input = useRef<HTMLInputElement>(null);
  const list = useRef<HTMLUListElement>(null);
  const restoreTo = useRef<HTMLElement | null>(null);
  const entries = useMemo(buildEntries, []);

  const results = useMemo(() => {
    const needle = q.trim().toLowerCase();
    const scored = entries
      .map((e) => ({ e, s: score(e, needle) }))
      .filter((x) => x.s > 0)
      .sort((a, b) => b.s - a.s || KIND_ORDER.indexOf(a.e.kind) - KIND_ORDER.indexOf(b.e.kind));
    const picked = needle ? scored.slice(0, 12) : scored;
    // Group headings only when the list is unfiltered — a search result is
    // a ranking, and headings would break the rank.
    return { flat: picked.map((x) => x.e), grouped: !needle };
  }, [entries, q]);

  const close = useCallback(() => {
    setOpen(false);
  }, []);

  const go = useCallback(
    (entry: Entry) => {
      setOpen(false);
      if (entry.external) {
        window.open(entry.href, "_blank", "noreferrer,noopener");
        return;
      }
      router.push(entry.href);
    },
    [router],
  );

  // Global keys: ⌘K / Ctrl+K toggles; "/" opens when nothing is focused.
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      const k = e.key.toLowerCase();
      if ((e.metaKey || e.ctrlKey) && k === "k") {
        e.preventDefault();
        setOpen((v) => !v);
        return;
      }
      if (k === "/" && !open) {
        const t = e.target as HTMLElement | null;
        const typing = t && (t.tagName === "INPUT" || t.tagName === "TEXTAREA" || t.isContentEditable);
        if (typing) return;
        e.preventDefault();
        setOpen(true);
      }
    };
    const onOpen = () => setOpen(true);
    window.addEventListener("keydown", onKey);
    window.addEventListener("site:search", onOpen);
    return () => {
      window.removeEventListener("keydown", onKey);
      window.removeEventListener("site:search", onOpen);
    };
  }, [open]);

  // Open: remember focus, lock the page, focus the prompt. Close: restore.
  useEffect(() => {
    if (!open) return;
    restoreTo.current = document.activeElement as HTMLElement | null;
    setQ("");
    setActive(0);
    track("palette_open");
    const prev = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    const id = window.setTimeout(() => input.current?.focus(), 20);
    return () => {
      window.clearTimeout(id);
      document.body.style.overflow = prev;
      restoreTo.current?.focus?.();
    };
  }, [open]);

  // Keep the active option in view as the arrows move it.
  useEffect(() => {
    if (!open) return;
    const el = list.current?.querySelector<HTMLElement>(`[data-index="${active}"]`);
    el?.scrollIntoView({ block: "nearest" });
  }, [active, open]);

  useEffect(() => setActive(0), [q]);

  if (!open) return null;

  const flat = results.flat;
  const onKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === "Escape") {
      e.preventDefault();
      close();
    } else if (e.key === "ArrowDown") {
      e.preventDefault();
      setActive((i) => (flat.length ? (i + 1) % flat.length : 0));
    } else if (e.key === "ArrowUp") {
      e.preventDefault();
      setActive((i) => (flat.length ? (i - 1 + flat.length) % flat.length : 0));
    } else if (e.key === "Enter") {
      e.preventDefault();
      const entry = flat[active];
      if (entry) go(entry);
    } else if (e.key === "Tab") {
      // The dialog is one field and one list; Tab stays inside.
      e.preventDefault();
    }
  };

  let lastKind: Kind | null = null;

  return (
    <div className={styles.backdrop} onClick={(e) => e.target === e.currentTarget && close()}>
      <div className={styles.panel} role="dialog" aria-modal="true" aria-label="Search the site">
        <div className={styles.head}>
          <input
            ref={input}
            className={styles.input}
            type="text"
            role="combobox"
            aria-expanded="true"
            aria-controls="palette-listbox"
            aria-activedescendant={flat[active] ? `palette-opt-${active}` : undefined}
            aria-autocomplete="list"
            aria-label="Go to"
            autoComplete="off"
            spellCheck={false}
            placeholder="Search projects, writing and pages"
            value={q}
            onChange={(e) => setQ(e.target.value)}
            onKeyDown={onKeyDown}
          />
          <button type="button" className={styles.close} onClick={close}>
            Close
          </button>
        </div>

        <ul ref={list} id="palette-listbox" role="listbox" aria-label="Destinations" className={styles.list}>
          {flat.length === 0 ? (
            <li className={styles.empty} role="presentation">
              Nothing found. Try a shorter word.
            </li>
          ) : (
            flat.map((entry, i) => {
              const heading = results.grouped && entry.kind !== lastKind ? KIND_LABEL[entry.kind] : null;
              lastKind = entry.kind;
              return (
                <li key={entry.id} role="presentation" className={styles.row}>
                  {heading ? (
                    <span className={styles.group} aria-hidden="true">
                      {heading}
                    </span>
                  ) : null}
                  <button
                    type="button"
                    id={`palette-opt-${i}`}
                    role="option"
                    aria-selected={i === active}
                    data-index={i}
                    data-kind={entry.kind}
                    className={styles.option}
                    onMouseMove={() => setActive(i)}
                    onClick={() => go(entry)}
                    tabIndex={-1}
                  >
                    <span className={styles.label}>{entry.label}</span>
                    {entry.meta ? <span className={styles.meta}>{entry.meta}</span> : null}
                    <span className={styles.go} aria-hidden="true">
                      {entry.external ? "↗" : "↵"}
                    </span>
                  </button>
                </li>
              );
            })
          )}
        </ul>
      </div>
    </div>
  );
}
