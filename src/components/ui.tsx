import Ali from "@/components/Ali";
import HeaderRing from "@/components/HeaderRing";
import { rings, type Ring } from "@/content/rings";
import Link from "next/link";
import type { ReactNode } from "react";
import LiveSky from "@/components/world/LiveSky";
import { skies, type Sky } from "@/content/skies";
import { DRAFT } from "@/content/types";
import CopyBlock from "./CopyBlock";
import { BODY_FIGURE, BODY_LINK, bodyTable, bodyTemplate } from "@/lib/bodyText";
import styles from "./ui.module.scss";

export function Section({
  children,
  id,
  "data-section": dataSection,
}: {
  children: ReactNode;
  id?: string;
  "data-section"?: string;
}) {
  return (
    <section className={styles.section} id={id} data-section={dataSection}>
      {children}
    </section>
  );
}

export function SectionHead({ title, action }: { title: string; action?: ReactNode }) {
  return (
    <div className={styles.sectionHead}>
      <h2 className={styles.sectionTitle}>{title}</h2>
      {action}
    </div>
  );
}

/** A ring of work, with or without Ali standing in it. */
export function Scene({ ring, ali, centre, first }: { ring: Ring["id"]; first?: number; ali?: boolean; centre?: boolean }) {
  return (
    <div className={styles.pageScene} data-ali={ali || undefined} data-centre={centre || undefined}>
      <HeaderRing panels={rings.find((r) => r.id === ring)!.panels} first={first} />
      {ali ? (
        <div className={styles.pageAli}>
          <Ali priority={!centre} />
        </div>
      ) : null}
    </div>
  );
}

export function PageHeader({
  label,
  title,
  lede,
  figure,
  actions,
  scene,
  ali,
  sky,
}: {
  /** Only where the title alone does not say what kind of page this is. */
  label?: string;
  title: string;
  lede?: string;
  figure?: ReactNode;
  /** A page whose job is an action shows the action on its first screen. */
  actions?: ReactNode;
  /** Which of the home page's rings turns behind this page's title. */
  scene?: Ring["id"];
  /** Ali stands in the ring. */
  ali?: boolean;
  /** Which sky is behind it (public/skies). Left out, the title picks one and keeps it. */
  sky?: Sky;
}) {
  const words = title.split(" ");
  const last = scene && words.length > 1 ? words.splice(words[words.length - 1].length < 4 && words.length > 3 ? -2 : -1).join(" ") : null;
  const names = Object.keys(skies) as Sky[];
  const behind = sky ?? names[[...title].reduce((n, c) => (n * 31 + c.charCodeAt(0)) % 9973, 0) % names.length];
  return (
    <div className={styles.pageHeader} data-sky-head data-figure={figure ? "" : undefined} data-scene={scene} data-ali={ali || undefined}>
      <div className={styles.pageSky} aria-hidden="true">
        <LiveSky sky={behind} />
      </div>
      <div className={styles.pageText}>
        {label ? <p className={styles.pageLabel}>{label}</p> : null}
        <h1 className={styles.pageTitle}>
          {words.join(" ")}
          {last ? <em> {last}</em> : null}
        </h1>
        {lede ? <p className={styles.lede}>{lede}</p> : null}
        {actions ? <div data-pull className={styles.buttonRow}>{actions}</div> : null}
      </div>
      {figure ? <div className={styles.pageFigure}>{figure}</div> : null}
      {scene ? <Scene ring={scene} ali={ali} first={[...title].reduce((n, c) => n + c.charCodeAt(0), 0) % 9} /> : null}
    </div>
  );
}

export function Status({ children, idle }: { children: ReactNode; idle?: boolean }) {
  return (
    <span className={`${styles.status} ${idle ? styles.statusIdle : ""}`}>
      <span className={styles.dot} aria-hidden="true" />
      {children}
    </span>
  );
}

export function DraftFlag({ note }: { note?: string }) {
  return (
    <span className={styles.draft}>
      Needs input{note ? ` — ${note}` : ""}
    </span>
  );
}

/** Renders report/note copy, swapping the DRAFT sentinel for a visible flag. */
export function Body({
  value,
  // A note's copy sits straight under the page h1, so its "## " subheads
  // are h2 there; inside a report's rows they stay h3.
  subheadLevel: Sub = "h3",
  // Drawn figures a "@figure <id>" line places (field notes). An id with no
  // figure renders nothing rather than the marker.
  figures,
}: {
  value: string | string[];
  subheadLevel?: "h2" | "h3";
  figures?: Record<string, ReactNode>;
}) {
  const parts = Array.isArray(value) ? value : [value];
  const Minor = Sub === "h2" ? "h3" : "h4";
  return (
    <div className={styles.rowBody}>
      {parts.map((part, i) =>
        BODY_FIGURE.test(part) ? (
          <div key={i} className={styles.bodyFigure}>
            {figures?.[part.replace(BODY_FIGURE, "$1")] ?? null}
          </div>
        ) : part.startsWith(DRAFT) ? (
          <p key={i}>
            <DraftFlag note={part.slice(DRAFT.length).replace(/^\s*—\s*/, "")} />
          </p>
        ) : part.startsWith("### ") ? (
          // One level down — an entry inside a section (a guide's tools).
          <Minor key={i} className={styles.rowSubheadMinor}>
            {part.slice(4)}
          </Minor>
        ) : part.startsWith("## ") ? (
          // A long note needs structure; a "## " prefix becomes a real
          // subheading, and "### " the level under it.
          <Sub key={i} className={styles.rowSubhead}>
            {part.slice(3)}
          </Sub>
        ) : bodyTable(part) ? (
          <BodyTable key={i} rows={bodyTable(part)!} />
        ) : bodyTemplate(part) ? (
          <CopyBlock key={i} {...bodyTemplate(part)!} />
        ) : (
          <p key={i}>{inline(part)}</p>
        ),
      )}
    </div>
  );
}

/*
 * A small comparison inside body copy (2026-12-22). A table on a desktop; on a
 * phone each row stacks, with the column's name in front of its cell, because
 * three columns of prose do not fit 335px.
 */
function BodyTable({ rows: [head, ...rows] }: { rows: string[][] }) {
  return (
    <table className={styles.bodyTable}>
      <thead>
        <tr>
          {head.map((h) => (
            <th key={h} scope="col">
              {h}
            </th>
          ))}
        </tr>
      </thead>
      <tbody>
        {rows.map((r) => (
          <tr key={r[0]}>
            {r.map((cell, c) =>
              c === 0 ? (
                <th key={c} scope="row">
                  {inline(cell)}
                </th>
              ) : (
                <td key={c} data-label={head[c]}>
                  {inline(cell)}
                </td>
              ),
            )}
          </tr>
        ))}
      </tbody>
    </table>
  );
}

/*
 * Links inside body copy (2026-10-01): `[label](https://…)` or `[label](/path)`
 * (lib/bodyText.ts). Parsed into elements, never injected as HTML. A guide
 * that names a tool should let the reader reach it.
 */
function inline(text: string): ReactNode {
  if (!text.includes("](")) return text;
  const out: ReactNode[] = [];
  let last = 0;
  for (const m of text.matchAll(BODY_LINK)) {
    const [whole, label, href] = m;
    const at = m.index ?? 0;
    if (at > last) out.push(text.slice(last, at));
    out.push(
      href.startsWith("/") ? (
        <Link key={at} href={href} className={styles.bodyLink}>
          {label}
        </Link>
      ) : (
        <a key={at} href={href} className={styles.bodyLink} target="_blank" rel="noreferrer noopener">
          {label}
        </a>
      ),
    );
    last = at + whole.length;
  }
  if (last < text.length) out.push(text.slice(last));
  return out;
}

/*
 * Re-exported from its own client module — see Row.tsx for why it is not
 * defined inline here. Callers keep importing `{ Row } from "@/components/ui"`,
 * so nothing at the eight call sites had to change.
 */
export { default as Row } from "./Row";

export function TagRow({ items }: { items: string[] }) {
  return (
    <ul className={styles.tagRow}>
      {items.map((item) => (
        <li key={item} className={styles.tag}>
          {item}
        </li>
      ))}
    </ul>
  );
}

export function ButtonLink({
  href,
  children,
  primary,
  external,
}: {
  href: string;
  children: ReactNode;
  primary?: boolean;
  external?: boolean;
}) {
  const className = `${styles.button} ${primary ? styles.buttonPrimary : ""}`;
  if (external) {
    return (
      <a className={className} href={href} target="_blank" rel="noreferrer noopener">
        {children}
      </a>
    );
  }
  return (
    <Link className={className} href={href}>
      {children}
    </Link>
  );
}

/** Every page ends with one place to go next. */
export function NextStep({ href, title, premise }: { href: string; title: string; premise?: string }) {
  return (
    <Link href={href} className={styles.next}>
      <span className={styles.nextTitle}>
        {title} <span aria-hidden="true">→</span>
      </span>
      {premise ? <span className={styles.nextPremise}>{premise}</span> : null}
    </Link>
  );
}

/** Previous, position, next. Wraps at the ends. */
export function Pager({
  index,
  total,
  prev,
  next,
  unit,
}: {
  index: number;
  total: number;
  prev: { href: string; title: string };
  next: { href: string; title: string };
  /** What one entry is called: "Project" or "Case study". */
  unit: string;
}) {
  return (
    <nav className={styles.pager} aria-label={`${unit} list`}>
      <Link href={prev.href} className={styles.pagerLink} rel="prev">
        <span className={styles.pagerKicker}>← Previous</span>
        <span className={styles.pagerTitle}>{prev.title}</span>
      </Link>
      <span className={styles.pagerPos}>
        {unit} {index + 1} of {total}
      </span>
      <Link href={next.href} className={`${styles.pagerLink} ${styles.pagerNext}`} rel="next">
        <span className={styles.pagerKicker}>Next →</span>
        <span className={styles.pagerTitle}>{next.title}</span>
      </Link>
    </nav>
  );
}

/** A strip of numbers. Every value comes from content; `note` says where it is from. */
export function Readout({
  items,
  label,
}: {
  items: { value: number; label: string; prefix?: string; suffix?: string; note?: string }[];
  label?: string;
}) {
  return (
    <dl className={styles.readout} aria-label={label}>
      {items.map((it) => (
        <div key={it.label} className={styles.readoutCell}>
          <dd className={styles.readoutValue}>
            {it.prefix}
            {it.value.toLocaleString("en-US")}
            {it.suffix}
          </dd>
          <dt className={styles.readoutLabel}>
            {it.label}
            {it.note ? <span className={styles.readoutNote}> · {it.note}</span> : null}
          </dt>
        </div>
      ))}
    </dl>
  );
}

export { styles as ui };
