import { ImageResponse } from "next/og";
import { profile } from "@/content/profile";

export const alt = `${profile.name}: bring me the mess, I'll sort it out.`;
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

/** The share card for the site: the one idea, a name, and nothing else to read. */
export default function OpenGraphImage() {
  return new ImageResponse(
    (
      <div style={{ width: "100%", height: "100%", display: "flex", flexDirection: "column", justifyContent: "space-between", padding: "64px 72px", background: "#060810", color: "#ffffff" }}>
        <div style={{ fontSize: 92, letterSpacing: -4, lineHeight: 1.02, maxWidth: 1000 }}>Bring me the mess. I’ll sort it out.</div>
        <div style={{ display: "flex", justifyContent: "space-between", fontSize: 34 }}>
          <span>{profile.name}</span>
          <span>Product, design and engineering</span>
        </div>
      </div>
    ),
    size,
  );
}
