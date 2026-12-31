import Link from "next/link";
import type { Mission } from "@/content/types";
import { proofLabel } from "@/lib/success";
import Figure from "./Figure";
import styles from "./MissionRow.module.scss";

export default function MissionRow({ mission }: { mission: Mission }) {
  return (
    <article className={styles.row}>
      <div className={styles.body}>
        <h3 className={styles.title}>
          <Link href={`/missions/${mission.slug}`}>{mission.title}</Link>
        </h3>
        <p className={styles.meta}>
          {mission.org} · {mission.status === "active" ? "In progress" : "Shipped"} · {proofLabel(mission)}
        </p>
        <p>{mission.premise}</p>
        <dl className={styles.stats}>
          {mission.signals.map((s) => (
            <div key={s.label}>
              <dt>{s.label}</dt>
              <dd>{s.value}</dd>
            </div>
          ))}
        </dl>
        <p className={styles.meta}>{mission.stack.join(", ")}</p>
        {mission.links?.map((l) => (
          <a key={l.href} href={l.href} target="_blank" rel="noreferrer noopener" className={styles.link}>
            {l.label} <span aria-hidden="true">↗</span>
          </a>
        ))}
      </div>
      <Figure src={mission.cover} alt="" />
    </article>
  );
}
