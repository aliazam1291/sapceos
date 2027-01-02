"use client";

import Image from "next/image";
import { useEffect, useRef, useState } from "react";
import { usePlay } from "@/components/play/usePlay";
import type { LiveCover as Live } from "./live";
import s from "./cover.module.scss";

/**
 * A cover that can be played with: drag to spin it, pick a piece up and throw
 * it, tap a piece, take it all apart. The picture is there first, and stays for
 * anyone without 3D or who asked for less motion. `src` is /covers/<id>.webp;
 * change it and the next set drops in.
 */
export default function LiveCover({ src, alt, priority, sizes = "(max-width: 900px) 94vw, 760px", shape = "whole" }: { src: string; alt: string; priority?: boolean; sizes?: string; shape?: "whole" | "figure" | "stage" }) {
  const id = src.replace(/^.*\/|\.webp$/g, "");
  const host = useRef<HTMLDivElement>(null), room = useRef<HTMLSpanElement>(null), live = useRef<Live | null>(null);
  const shown = useRef(id), down = useRef<{ x: number; y: number; far: boolean } | null>(null);
  const { mount, near, ready, onReady, onLost } = usePlay(host, "200px", true);
  const [apart, setApart] = useState(false);
  const [used, setUsed] = useState(false);
  const [words, setWords] = useState<{ title: string; kind: string } | null>(null);

  useEffect(() => {
    if (!mount) return;
    let over = false, made: Live | null = null;
    // Its own canvas each time: one that lost its graphics cannot be used again.
    const canvas = document.createElement("canvas"), box = room.current!;
    box.append(canvas);
    const first = shown.current;
    import("./live")
      .then(async ({ liveCover }) => {
        if (over) return;
        made = await liveCover(canvas, first, { lost: onLost, grab: (on, held) => (canvas.style.cursor = held ? "grabbing" : on ? "grab" : "") });
        if (over) return made.end();
        live.current = made;
        if (shown.current !== first) made.show(shown.current);
        setWords(made.words(shown.current));
        onReady();
        // It wakes up, so it is plain that it is alive.
        setTimeout(() => !over && made!.ripple(), 650);
      })
      .catch(() => !over && onLost());
    return () => {
      over = true;
      live.current = null;
      made?.end();
      canvas.remove();
    };
    // usePlay's two callbacks only set state.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [mount]);

  useEffect(() => live.current?.live(near), [near, ready]);
  useEffect(() => {
    if (shown.current === id) return;
    shown.current = id;
    setApart(false);
    live.current?.show(id);
    if (live.current) setWords(live.current.words(id));
  }, [id]);

  const take = (now: boolean) => {
    setApart(now);
    setUsed(true);
    live.current?.apart(now);
  };

  return (
    <div ref={host} className={s.cover} data-shape={shape} data-live={ready || undefined} data-tilt={ready || shape === "stage" ? undefined : ""}>
      <Image key={src} src={src} alt={alt} width={1200} height={796} sizes={sizes} priority={priority} className={s.still} />
      <div
        aria-hidden="true"
        className={s.room}
        onPointerDown={(e) => {
          if (e.button || !live.current) return;
          e.currentTarget.setPointerCapture(e.pointerId);
          down.current = { x: e.clientX, y: e.clientY, far: false };
          live.current.pointer.down(e.clientX, e.clientY, e.pointerType === "mouse");
        }}
        onPointerMove={(e) => {
          const d = down.current;
          if (d && !d.far) {
            if (Math.hypot(e.clientX - d.x, e.clientY - d.y) < 6) return;
            d.far = true;
            setUsed(true);
          }
          live.current?.pointer.move(e.clientX, e.clientY, e.pointerType === "mouse");
        }}
        onPointerUp={(e) => {
          if (!down.current) return;
          live.current?.pointer.up(!down.current.far, e.clientX, e.clientY);
          down.current = null;
        }}
        onPointerCancel={() => {
          if (down.current) live.current?.pointer.up(false);
          down.current = null;
        }}
        onPointerLeave={() => !down.current && live.current?.pointer.leave()}
      >
        <span ref={room} />
        {words ? (
          <p key={words.title} className={s.words}>
            {words.kind}
            <b>{words.title}</b>
          </p>
        ) : null}
      </div>
      {ready ? (
        <div className={s.play}>
          <p data-used={used || undefined}>
            <span className={s.mouse}>Drag to spin, or pick a piece up</span>
            <span className={s.touch}>Swipe to spin, tap a piece</span>
          </p>
          <button type="button" onClick={() => (setUsed(true), live.current?.spin(11))}>
            Spin
          </button>
          <button type="button" aria-pressed={apart} onClick={() => take(!apart)}>
            {apart ? "Put it back" : "Take it apart"}
          </button>
        </div>
      ) : null}
    </div>
  );
}
