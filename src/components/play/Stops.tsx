import Image from "next/image";
import Link from "next/link";
import type { ReactNode } from "react";
import s from "./stops.module.scss";

/** What the jet passes on its way down the home page. */

/** The results: a number, what it counts, and the story below it. */
export function Results({ items }: { items: { key: string; value: string; label: string; children: ReactNode }[] }) {
  return (
    <ul className={s.row} tabIndex={0} aria-label="Results">
      {items.map((p) => (
        <li key={p.key}>
          <p className={s.value}>{p.value}</p>
          <p className={s.label}>{p.label}</p>
          {p.children}
        </li>
      ))}
    </ul>
  );
}

export function SmallResults({ items }: { items: { value: string; text: string }[] }) {
  return (
    <ul className={`${s.row} ${s.small}`} tabIndex={0} aria-label="More results">
      {items.map((p) => (
        <li key={p.value}>
          <strong className={s.value}>{p.value}</strong>
          <p className="mt-4 text-neutral-300">{p.text}</p>
        </li>
      ))}
    </ul>
  );
}

// Four manoeuvres, one for each step: search in a spiral, climb, join a
// formation, loop back over where you started. Each ends at the little jet.
const moves = [
  { d: "M60 62c6-5 2-14-7-13-12 1-17 15-10 25 9 13 31 11 39-4 11-20-4-45-28-46C30 23 12 46 15 72", x: 15, y: 72, a: 186 },
  { d: "M10 98c34 0 46-8 58-30 8-15 16-26 32-38", x: 100, y: 30, a: 53 },
  { d: "M24 106c0-28 8-42 20-54M96 106c0-28-8-42-20-54M60 106V30", x: 60, y: 30, a: 0 },
  { d: "M8 92h50c26 0 40-16 40-35S83 24 64 24 32 38 32 56s14 36 42 36h28", x: 102, y: 92, a: 90 },
];

export function Steps({ items }: { items: readonly { step: string; how: string; example: string }[] }) {
  return (
    <ol className={s.steps}>
      {items.map((m, i) => (
        <li key={m.step}>
          <svg aria-hidden="true" viewBox="0 0 120 120" fill="none">
            <path d={moves[i].d} stroke="#5d7bff" strokeWidth="2.5" strokeLinecap="round" />
            <path transform={`translate(${moves[i].x} ${moves[i].y}) rotate(${moves[i].a})`} d="M0-15 3-4 13 5v3L3 6v4l4 4H-7l4-4V6l-10 2V5L-3-4Z" fill="#fff" />
          </svg>
          <div>
            <h3 className="text-2xl leading-tight font-semibold text-white md:text-3xl">{m.step}</h3>
            <p className="mt-3 max-w-[44ch] text-lg">{m.how}</p>
            <p className="mt-3 text-hot">{m.example}</p>
          </div>
        </li>
      ))}
    </ol>
  );
}

export function ToolList({ items }: { items: { href: string; name: string; text: string }[] }) {
  return (
    <ul className={s.tools}>
      {items.map((t) => (
        <li key={t.href}>
          <Link href={t.href}>
            <span>
              <strong>{t.name}</strong>
              <small>{t.text}</small>
            </span>
            <span aria-hidden="true">→</span>
          </Link>
        </li>
      ))}
    </ul>
  );
}

export function Gallery({ items }: { items: { slug: string; cover: string; title: string; text: string; alt: string }[] }) {
  return (
    <ul className={s.gallery} tabIndex={0} aria-label="Design work">
      {items.map((p) => (
        <li key={p.slug}>
          <Image src={p.cover} alt={p.alt} width={1200} height={800} sizes="(max-width: 768px) 92vw, 600px" />
          <h3 className="mt-5 text-xl font-semibold text-white">{p.title}</h3>
          <p className="mt-1 max-w-[56ch]">{p.text}</p>
        </li>
      ))}
    </ul>
  );
}

/** Where he has worked, as a pilot's log: newest first. */
export function Logbook({ items }: { items: { when: string; org: string; what: string }[] }) {
  return (
    <ol className={s.log}>
      {items.map((w) => (
        <li key={w.org}>
          <p>{w.when}</p>
          <h3>{w.org}</h3>
          <p>{w.what}</p>
        </li>
      ))}
    </ol>
  );
}

export function Takeoff({ href, title, text, action }: { href: string; title: string; text: string; action: string }) {
  return (
    <Link href={href} className={s.takeoff}>
      <Image src="/play/fly.webp" alt="" width={1600} height={1000} sizes="(max-width: 1280px) 96vw, 1200px" />
      <div>
        <h2>{title}</h2>
        <p>{text}</p>
        <b>
          {action} <span aria-hidden="true">→</span>
        </b>
      </div>
    </Link>
  );
}
