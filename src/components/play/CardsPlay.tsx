"use client";

import dynamic from "next/dynamic";
import { useRef, type ReactNode } from "react";
import { usePlay } from "./usePlay";

const CardObjects = dynamic(() => import("./CardObjects"), { ssr: false });

/** Lays one canvas over the project cards so each can hold a 3D object. */
export default function CardsPlay({ children }: { children: ReactNode }) {
  const host = useRef<HTMLDivElement>(null);
  const play = usePlay(host, "900px");
  return (
    <div ref={host} className="group/play relative" data-play={play.ready || undefined}>
      {children}
      <div aria-hidden="true" className={`pointer-events-none absolute inset-0 z-10 transition-opacity duration-500 ${play.ready ? "" : "opacity-0"}`}>
        {play.mount ? <CardObjects host={host} live={play.near} onReady={play.onReady} onLost={play.onLost} /> : null}
      </div>
    </div>
  );
}
