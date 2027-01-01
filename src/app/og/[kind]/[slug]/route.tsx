import { ImageResponse } from "next/og";
import { notFound } from "next/navigation";
import { getMission, missions } from "@/content/missions";
import { profile } from "@/content/profile";
import { hostedWriting, isLive } from "@/content/writing";

/*
 * A share card for every article and report without a cover of its own
 * (2026-12-16). Those pages unfurled on LinkedIn, Slack and WhatsApp as the
 * site's home card, so a shared article looked like a link to the front
 * door. The card carries the entry's own title, its kind and the author, in
 * the same type and palette as the site card. Rendered at build time.
 */
export const dynamic = "force-static";
export const dynamicParams = false;

type Params = { kind: string; slug: string };

export function generateStaticParams(): Params[] {
  return [
    ...hostedWriting.filter((p) => isLive(p) && !p.cover).map((p) => ({ kind: "writing", slug: p.slug! })),
    ...missions.filter((m) => !m.cover).map((m) => ({ kind: "missions", slug: m.slug })),
  ];
}

function entry({ kind, slug }: Params) {
  if (kind === "missions") {
    const m = getMission(slug);
    return m ? { label: "Product case study", title: m.title } : null;
  }
  const p = hostedWriting.find((w) => w.slug === slug);
  return p ? { label: p.kind[0].toUpperCase() + p.kind.slice(1), title: p.title } : null;
}

export async function GET(_: Request, { params }: { params: Promise<Params> }) {
  const card = entry(await params);
  if (!card) notFound();
  return new ImageResponse(
    (
      <div style={{ width: "100%", height: "100%", display: "flex", flexDirection: "column", justifyContent: "space-between", padding: "64px 72px", background: "#060810", color: "#f6f2ea" }}>
        <div style={{ fontSize: 30 }}>{card.label}</div>
        <div style={{ fontSize: card.title.length > 44 ? 72 : 88, letterSpacing: -3, lineHeight: 1.06 }}>{card.title}</div>
        <div style={{ fontSize: 30 }}>{profile.name}</div>
      </div>
    ),
    { width: 1200, height: 630 },
  );
}
