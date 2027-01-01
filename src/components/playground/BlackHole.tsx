"use client";

import dynamic from "next/dynamic";
import { useRef } from "react";
import { usePlay } from "@/components/play/usePlay";

const Scene = dynamic(() => import("./SingularityScene"), { ssr: false });

export default function BlackHole() {
  const host = useRef<HTMLDivElement>(null);
  const play = usePlay(host);
  return (
    <div ref={host} style={{ position: "relative", height: "min(82svh, 46rem)", overflow: "hidden", touchAction: "pan-y", cursor: "grab", userSelect: "none" }}>
      <div aria-hidden="true" style={{ position: "absolute", inset: 0 }}>{play.mount ? <Scene hostRef={host} /> : null}</div>
    </div>
  );
}
