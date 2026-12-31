import type { ReactNode } from "react";
import styles from "./ui.module.scss";

/** A labelled row. On a report page the label is a real heading. */
export default function Row({ label, heading, children }: { label: string; heading?: "h2" | "h3"; children: ReactNode }) {
  const Label = heading ?? "div";
  return (
    <div className={styles.row}>
      <Label className={styles.rowLabel}>{label}</Label>
      {children}
    </div>
  );
}
