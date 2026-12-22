"use client";

import { useState } from "react";
import styles from "./CopyBlock.module.scss";

/**
 * A block of text the reader is meant to take away (a template, a prompt):
 * set as written, with one button that copies it. Body copy places one with
 * a "@template <title>" part (lib/bodyText.ts). The text is in the HTML, so
 * it reads, selects and gets indexed without the script.
 */
export default function CopyBlock({ title, text }: { title: string; text: string }) {
  const [state, setState] = useState<"idle" | "copied" | "failed">("idle");
  const copy = async () => {
    try {
      await navigator.clipboard.writeText(text);
      setState("copied");
    } catch {
      setState("failed");
    }
    window.setTimeout(() => setState("idle"), 2400);
  };
  return (
    <figure className={styles.block}>
      <figcaption className={styles.head}>
        <span className={styles.title}>{title}</span>
        <button type="button" className={styles.copy} onClick={copy}>
          <span aria-live="polite">{state === "copied" ? "Copied" : state === "failed" ? "Select it by hand" : "Copy"}</span>
        </button>
      </figcaption>
      <pre className={styles.text}>{text}</pre>
    </figure>
  );
}
