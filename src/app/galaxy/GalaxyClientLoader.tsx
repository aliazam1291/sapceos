"use client";

import dynamic from "next/dynamic";

const InteractiveGalaxy = dynamic(
  () => import("@/components/space/InteractiveGalaxy"),
  {
    ssr: false,
    loading: () => <p style={{ padding: "var(--space-6)" }}>Loading the 3D map…</p>,
  }
);

export default function GalaxyClientLoader() {
  return <InteractiveGalaxy allowFullscreen={false} />;
}
