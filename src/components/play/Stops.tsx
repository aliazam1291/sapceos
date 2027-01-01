import Image from "next/image";
import Link from "next/link";
import type { ReactNode } from "react";
import s from "./stops.module.scss";

/** Everything that stands beside the road on the home page. RoadLine lights
    each [data-sign] as the car reaches it. */

const late = (i: number) => ({ "--late": `${i * 0.12}s` }) as React.CSSProperties;

/** Blue signs on a gantry: a number, what it counts, and the story below. */
export function Gantry({ items, active }: { items: { key: string; value: string; label: string; children: ReactNode }[]; active?: number }) {
  return (
    <ul className={s.gantry} tabIndex={0} aria-label="Results">
      {items.map((p, i) => (
        <li key={p.key}>
          <div data-sign data-active={active === i || undefined} style={late(i)} className={s.sign}>
            <strong>{p.value}</strong>
            <span>{p.label}</span>
          </div>
          {p.children}
        </li>
      ))}
    </ul>
  );
}

/** The same gantry with white local signs, for the smaller results. */
export function SmallGantry({ items }: { items: { value: string; text: string }[] }) {
  return (
    <ul className={s.gantry} tabIndex={0} aria-label="More results">
      {items.map((p, i) => (
        <li key={p.value}>
          <strong data-sign style={late(i)} className={s.white}>
            {p.value}
          </strong>
          <p className="mt-5 text-neutral-300">{p.text}</p>
        </li>
      ))}
    </ul>
  );
}

// A fork, a winding road, a merge and a way back round: one turn for each step.
const turns = [
  "M50 84V58M50 58C50 44 32 46 32 28M50 58C50 44 68 46 68 28M24 36l8-10 8 10M60 36l8-10 8 10",
  "M42 84C42 68 64 68 62 54S38 44 42 24M33 33l9-11 8 12",
  "M50 24v60M50 62C50 50 30 52 30 38M41 34l9-11 9 11",
  "M50 84V70M50 70A20 20 0 1 1 68 42M70 54l-1-14-14 3",
];

export function Turns({ items }: { items: readonly { step: string; how: string; example: string }[] }) {
  return (
    <ol className={s.turns}>
      {items.map((m, i) => (
        <li key={m.step}>
          <span aria-hidden="true" className={s.post}>
            <span data-sign style={late(i % 2)} className={s.diamond}>
              <svg viewBox="0 0 100 100" fill="none" stroke="#0a0d18" strokeWidth="8" strokeLinecap="round" strokeLinejoin="round">
                <path d={turns[i]} />
              </svg>
            </span>
          </span>
          <div className="pt-3 md:pt-6">
            <h3 className="text-2xl leading-tight font-semibold text-white md:text-3xl">{m.step}</h3>
            <p className="mt-3 max-w-[44ch] text-lg">{m.how}</p>
            <p className="mt-3 text-hot">{m.example}</p>
          </div>
        </li>
      ))}
    </ol>
  );
}

const Up = () => (
  <svg aria-hidden="true" viewBox="0 0 40 40" fill="none" stroke="currentColor" strokeWidth="5" strokeLinecap="square">
    <path d="M9 31 30 10M14 9h17v17" />
  </svg>
);

export function DirectionBoard({ items }: { items: { href: string; name: string; text: string }[] }) {
  return (
    <div>
      <ul data-sign className={s.board}>
        {items.map((t) => (
          <li key={t.href}>
            <Link href={t.href}>
              <span>
                <strong>{t.name}</strong>
                <small>{t.text}</small>
              </span>
              <Up />
            </Link>
          </li>
        ))}
      </ul>
      <div aria-hidden="true" className={s.legs} />
    </div>
  );
}

export function Billboards({ items }: { items: { slug: string; cover: string; title: string; text: string; alt: string }[] }) {
  return (
    <ul className={s.billboards} tabIndex={0} aria-label="Design work">
      {items.map((p) => (
        <li key={p.slug}>
          <div data-sign className={s.billboard}>
            <Image src={p.cover} alt={p.alt} width={1200} height={800} sizes="(max-width: 768px) 92vw, 600px" />
          </div>
          <div className={s.caption}>
            <h3 className="text-xl font-semibold text-white">{p.title}</h3>
            <p className="mt-1 max-w-[56ch]">{p.text}</p>
          </div>
        </li>
      ))}
    </ul>
  );
}

/** Painted milestones, newest first, with the year on the stone. */
export function Milestones({ items }: { items: { when: string; org: string; what: string }[] }) {
  return (
    <ol className={s.stones}>
      {items.map((w) => {
        const [from, to] = w.when.split(" to ");
        return (
          <li key={w.org}>
            <div>
              <p className={s.stone}>
                <b>{from}</b>
                {to ? <span> to {to}</span> : null}
              </p>
              <span aria-hidden="true" className={s.ground} />
            </div>
            <div>
              <h3 className="text-2xl leading-tight font-semibold text-white">{w.org}</h3>
              <p className="mt-2 max-w-[44ch]">{w.what}</p>
            </div>
          </li>
        );
      })}
    </ol>
  );
}

export function Detour({ href, title, text, action }: { href: string; title: string; text: string; action: string }) {
  return (
    <Link href={href} data-sign className={s.detour}>
      <div>
        <h2>{title}</h2>
        <p>{text}</p>
        <b>
          {action} <span aria-hidden="true">→</span>
        </b>
      </div>
      <svg aria-hidden="true" viewBox="0 0 200 140" fill="none" stroke="#0a0d18" strokeWidth="22" strokeLinejoin="round">
        <path d="M14 126V70a34 34 0 0 1 34-34h104" />
        <path d="M128 4l40 32-40 32" />
      </svg>
    </Link>
  );
}
