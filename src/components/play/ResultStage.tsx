"use client";

import { useState, type ReactNode } from "react";
import LiveCover from "@/components/covers/LiveCover";
import ResultValue from "../ResultValue";
import s from "./stops.module.scss";

export type StageItem = { key: string; cover: string; name: string; value: string; label: string; children: ReactNode };

/** The results: open one and its set is built beside it. The list works without a script. */
export default function ResultStage({ items }: { items: StageItem[] }) {
  const [at, setAt] = useState(0);
  return (
    <div className={s.stage}>
      <LiveCover src={items[at].cover} alt="" shape="stage" sizes="(max-width: 1023px) 92vw, 800px" />
      <div>
        {items.map((p, i) => (
          <details key={p.key} name="results" open={i === 0} 
            onToggle={(e) => {
              if (!e.currentTarget.open || i === at) return;
              setAt(i);
              // The one above it closed, so its first line may have slipped under the picture.
              e.currentTarget.scrollIntoView({ block: "nearest" });
            }}
          >
            <summary>
              <span className={s.value}>
                <ResultValue value={p.value} />
              </span>
              <span className={s.name}>{p.name}</span>
              <svg aria-hidden="true" viewBox="0 0 16 16" width="16" height="16" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round">
                <path d="M3 6l5 5 5-5" />
              </svg>
            </summary>
            <p className={s.about}>{p.label}</p>
            {p.children}
          </details>
        ))}
      </div>
    </div>
  );
}
