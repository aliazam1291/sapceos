"use client";

import { useState } from "react";
import styles from "./tools.module.scss";

/** The result panel: a label, a copy button and the text, always in sync. */
export default function Output({ label, text, children }: { label: string; text: string; children?: React.ReactNode }) {
  const [copied, setCopied] = useState(false);
  const copy = async () => {
    try {
      await navigator.clipboard.writeText(text);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 1800);
    } catch {
      setCopied(false);
    }
  };
  return (
    <div className={styles.output}>
      <div className={styles.outputHead}>
        <span className={styles.label}>{label}</span>
        <button type="button" className={`${styles.button} ${styles.primary}`} onClick={copy}>
          {copied ? "Copied" : "Copy"}
        </button>
      </div>
      {children}
      <pre className={styles.pre} aria-live="polite" tabIndex={0}>
        {text}
      </pre>
    </div>
  );
}
