"use client";

import Image from "next/image";
import { useRef, useState } from "react";
import styles from "./WorkGallery.module.scss";

export type Work = {
  id: string;
  title: string;
  line: string;
  src?: string;
  /** Logos are shown whole; everything else fills its frame. */
  fit?: "cover" | "contain";
  /** A white logo needs a black tile. */
  dark?: boolean;
  /** What the filter sorts by. */
  kind: string;
  href?: string;
  linkLabel?: string;
};

/** A grid of design work. A picture opens larger; the filter shows one kind at a time. */
export default function WorkGallery({ items, filter }: { items: Work[]; filter?: boolean }) {
  const [kind, setKind] = useState<string | null>(null);
  const [open, setOpen] = useState<string | null>(null);
  const dialog = useRef<HTMLDialogElement>(null);

  const kinds = [...new Set(items.map((i) => i.kind))];
  const shown = items.filter((i) => !kind || i.kind === kind);
  const pictures = shown.filter((i) => i.src);
  const at = pictures.findIndex((i) => i.id === open);
  const current = pictures[at];
  const step = (by: number) => setOpen(pictures[(at + by + pictures.length) % pictures.length].id);

  const show = (id: string) => {
    setOpen(id);
    dialog.current?.showModal();
  };

  return (
    <>
      {filter ? (
        <div className={styles.filter} role="group" aria-label="Show one kind of work">
          {[null, ...kinds].map((k) => (
            <button key={k ?? "all"} type="button" className={styles.chip} aria-pressed={kind === k} onClick={() => setKind(k)}>
              {k ?? "All"} ({k ? items.filter((i) => i.kind === k).length : items.length})
            </button>
          ))}
        </div>
      ) : null}

      <ul className={styles.grid}>
        {shown.map((w) => (
          <li key={w.id} className={styles.item}>
            {w.src ? (
              <button type="button" className={styles.picture} data-fit={w.fit} data-dark={w.dark || undefined} onClick={() => show(w.id)}>
                <Image src={w.src} alt="" fill sizes="(max-width: 760px) 92vw, 33vw" />
                <span className="visually-hidden">View {w.title} larger</span>
              </button>
            ) : null}
            <h3 className={styles.title}>{w.title}</h3>
            <p className={styles.line}>{w.line}</p>
            {w.href ? (
              <a href={w.href} target="_blank" rel="noreferrer noopener" className={styles.link}>
                {w.linkLabel} <span className="visually-hidden">: {w.title}</span>
              </a>
            ) : null}
          </li>
        ))}
      </ul>

      <dialog
        ref={dialog}
        className={styles.dialog}
        aria-label={current?.title ?? "Design work"}
        onClose={() => setOpen(null)}
        onClick={(e) => e.target === e.currentTarget && dialog.current?.close()}
        onKeyDown={(e) => {
          if (e.key === "ArrowRight") step(1);
          if (e.key === "ArrowLeft") step(-1);
        }}
      >
        {current?.src ? (
          <div className={styles.stage}>
            <div className={styles.large} data-dark={current.dark || undefined}>
              <Image src={current.src} alt={`${current.title}: ${current.line}`} fill sizes="92vw" />
            </div>
            <div className={styles.bar}>
              <p>
                <b>{current.title}</b> {at + 1} of {pictures.length}
              </p>
              <button type="button" className={styles.chip} onClick={() => step(-1)}>
                Previous
              </button>
              <button type="button" className={styles.chip} onClick={() => step(1)}>
                Next
              </button>
              <button type="button" className={styles.chip} onClick={() => dialog.current?.close()}>
                Close
              </button>
            </div>
          </div>
        ) : null}
      </dialog>
    </>
  );
}
