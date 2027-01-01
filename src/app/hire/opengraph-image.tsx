import { ImageResponse } from "next/og";
import { lookingFor, openTo, profile } from "@/content/profile";
import { results } from "@/content/results";

export const alt = `${profile.name}: the recruiter brief. ${lookingFor}.`;
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

/** What a recruiter sees when the link is shared: who, which role, where, and four measured numbers from results.ts. */

const pick = (source: string, label: RegExp) => results.find((r) => r.source.startsWith(source) && label.test(r.label));
const numbers = [
  pick("Vahan Shakti", /Users/),
  pick("Mappls Shop", /Collections/),
  pick("Mappls Shop", /manual ops/),
  pick("IOCL GeoRTD", /Routes/),
].filter((r): r is NonNullable<typeof r> => Boolean(r));

const short: Record<string, string> = {
  Users: "users on one platform",
  "Collections, vs the manual process": "collections",
  "Less manual ops work, billing & accounts": "less manual ops work",
  "Routes injected": "routes injected",
};

export default function HireCard() {
  return new ImageResponse(
    (
      <div style={{ width: "100%", height: "100%", display: "flex", flexDirection: "column", justifyContent: "space-between", padding: "56px 72px", background: "#060810", color: "#f6f2ea" }}>
        <div style={{ display: "flex", flexDirection: "column", gap: 16 }}>
          <div style={{ fontSize: 88, letterSpacing: -4, lineHeight: 1 }}>{profile.name}</div>
          <div style={{ fontSize: 36 }}>{profile.title}</div>
          {/* One string: the renderer refuses several text children in a div. */}
          <div style={{ fontSize: 28 }}>{`Looking for ${lookingFor}. ${openTo}.`}</div>
        </div>
        <div style={{ display: "flex", gap: 28, borderTop: "3px solid #2f4dff", paddingTop: 26 }}>
          {numbers.map((n) => (
            <div key={n.label} style={{ display: "flex", flexDirection: "column", gap: 6, flex: 1 }}>
              <div style={{ fontSize: 52, letterSpacing: -2 }}>{n.value}</div>
              <div style={{ fontSize: 21 }}>{short[n.label] ?? n.label}</div>
            </div>
          ))}
        </div>
      </div>
    ),
    size,
  );
}
