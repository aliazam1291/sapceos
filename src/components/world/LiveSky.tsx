"use client";

import dynamic from "next/dynamic";
import { useRef } from "react";
import type { Sky } from "@/content/skies";
import { usePlay } from "@/components/play/usePlay";

const LiveSkyScene = dynamic(() => import("./LiveSkyScene"), { ssr: false });

/** Behind a page's title: a photograph of the sky first, then the sky itself, with the jet in it. */
export default function LiveSky({ sky }: { sky: Sky }) {
  const host = useRef<HTMLDivElement>(null);
  const play = usePlay(host);
  return (
    <div ref={host} data-live={play.ready || undefined} style={{ position: "absolute", inset: 0 }}>
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img src={`/skies/${sky}.webp`} alt="" width={1920} height={960} fetchPriority="high" />
      {play.mount ? <LiveSkyScene key={sky} sky={sky} live={play.near} onLive={play.onReady} onLost={play.onLost} /> : null}
    </div>
  );
}
