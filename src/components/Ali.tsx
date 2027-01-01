"use client";

import dynamic from "next/dynamic";
import { useRef } from "react";
import { usePlay } from "./play/usePlay";
import styles from "./Ali.module.scss";

const FigureScene = dynamic(() => import("./play/FigureScene"), { ssr: false });

/** Ali in 3D, standing. A still of the same view holds his place until he loads. */
export default function Ali({ wave = false, priority = false }: { wave?: boolean; priority?: boolean }) {
  const host = useRef<HTMLDivElement>(null);
  const play = usePlay(host, "200px");
  return (
    <div ref={host} className={styles.ali} data-ali data-play={play.ready || undefined} role="img" aria-label="Ali as a 3D character in dark space armour with curly hair and glasses">
      <img src="/figure/ali.webp" alt="" width={720} height={960} loading={priority ? "eager" : "lazy"} className={styles.still} />
      <div className={styles.canvas}>{play.mount ? <FigureScene host={host} wave={wave} live={play.near} onLive={play.onReady} onLost={play.onLost} /> : null}</div>
    </div>
  );
}
