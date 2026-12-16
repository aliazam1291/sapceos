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
    return m ? { label: "PRODUCT CASE STUDY", title: m.title } : null;
  }
  const p = hostedWriting.find((w) => w.slug === slug);
  return p ? { label: p.kind.toUpperCase(), title: p.title } : null;
}

export async function GET(_: Request, { params }: { params: Promise<Params> }) {
  const card = entry(await params);
  if (!card) notFound();
  return new ImageResponse(
    (
      <div
        style={{
          width: "100%",
          height: "100%",
          display: "flex",
          flexDirection: "column",
          justifyContent: "space-between",
          padding: "64px 72px",
          background: "radial-gradient(ellipse at 20% 0%, #0f2a20 0%, #060606 55%)",
          color: "#f2f5f8",
          fontFamily: "ui-sans-serif, system-ui, sans-serif",
        }}
      >
        <div style={{ display: "flex", alignItems: "center", gap: 14, fontSize: 24, letterSpacing: 4, color: "#3cdd9e" }}>
          <div style={{ width: 10, height: 10, borderRadius: 999, background: "#3cdd9e" }} />
          {card.label}
        </div>
        <div style={{ display: "flex", fontSize: card.title.length > 44 ? 72 : 88, fontWeight: 600, letterSpacing: -2, lineHeight: 1.08 }}>
          {card.title}
        </div>
        <div style={{ display: "flex", justifyContent: "space-between", borderTop: "1px solid rgba(190,230,215,0.22)", paddingTop: 26, fontSize: 28 }}>
          <span>{profile.name}</span>
          <span style={{ color: "#8e9aa8" }}>Product manager portfolio</span>
        </div>
      </div>
    ),
    { width: 1200, height: 630 },
  );
}
