"use client";

import dynamic from "next/dynamic";
import { useRef, useState, type ReactNode } from "react";
import { gallery } from "@/content/gallery";
import { usePlay } from "./usePlay";

const TunnelScene = dynamic(() => import("./TunnelScene"), { ssr: false });

/** His design work as a tunnel the page scrolls through. Without 3D, `children` stands in. */
export default function Tunnel({ title, children }: { title: string; children: ReactNode }) {
  const host = useRef<HTMLDivElement>(null);
  const play = usePlay(host, "900px");
  const [piece, setPiece] = useState(0);
  const g = gallery[piece];
  return (
    <div ref={host} data-tunnel={play.ready || undefined} className={`relative ${play.ready ? "h-[420svh]" : ""}`}>
      <div className={play.ready ? "sticky top-0 h-svh overflow-hidden" : "relative"}>
        {play.mount ? (
          <div aria-hidden="true" className={`absolute inset-0 transition-opacity duration-500 ${play.ready ? "" : "opacity-0"}`}>
            <TunnelScene host={host} live={play.near} onPiece={setPiece} onReady={play.onReady} onLost={play.onLost} />
          </div>
        ) : null}
        <h2 className={`pointer-events-none relative z-10 m-0 px-5 pt-8 text-[clamp(3rem,9vw,9rem)] leading-[0.9] font-semibold tracking-tighter text-white md:px-10`}>{title}</h2>
        {play.ready ? (
          <p aria-hidden="true" className="pointer-events-none absolute inset-x-5 bottom-8 z-10 flex items-end justify-between gap-6 text-lg text-neutral-300 md:inset-x-10">
            <span>
              <strong className="block text-2xl text-white md:text-4xl">{g.title}</strong>
              {g.kind}
            </span>
            <span className="tabular-nums">
              {piece + 1} of {gallery.length}
            </span>
          </p>
        ) : (
          children
        )}
      </div>
    </div>
  );
}
