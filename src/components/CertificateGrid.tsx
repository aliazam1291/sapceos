import type { certifications } from "@/content/profile";
import { ui } from "./ui";

export default function CertificateGrid({ items }: { items: typeof certifications }) {
  return (
    <ul className={ui.linkList}>
      {items.map((c) => (
        <li key={c.name}>
          <span>
            <b>{c.name}</b>
            <br />
            {c.issuer}
            {/\d/.test(c.date) ? `, ${c.date}` : null}
          </span>
          {c.image ? (
            <a href={c.image} target="_blank" rel="noreferrer noopener">
              View certificate<span className="visually-hidden">: {c.name}</span>
            </a>
          ) : null}
        </li>
      ))}
    </ul>
  );
}
