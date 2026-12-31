import type { Decision } from "@/content/decisions";
import { ui } from "./ui";
import styles from "./Decisions.module.scss";

/** The decisions: what I chose, the fact behind it, and how it can be checked. */
export default function Decisions({ items }: { items: Decision[] }) {
  return (
    <ol className={styles.list}>
      {items.map((d) => (
        <li key={d.id} id={d.id} className={ui.row}>
          <p className={styles.where}>{d.where}</p>
          <div className={ui.rowBody}>
            <h2 className={styles.call}>{d.call}</h2>
            <p>{d.fact}</p>
            <p className={styles.evidence}>
              <b>What it is based on:</b> {d.evidence}
              {d.measured ? ` (${d.measured} measured)` : ""}
            </p>
          </div>
        </li>
      ))}
    </ol>
  );
}
