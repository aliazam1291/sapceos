import { references } from "@/content/profile";
import { Section, SectionHead, ui } from "@/components/ui";

/** Renders nothing until profile.references holds real quotes. */
export default function References() {
  if (!references.length) return null;
  return (
    <Section id="references" data-section="References">
      <SectionHead title="What people I worked with said" />
      {references.map((r) => (
        <blockquote key={r.name} className={ui.row}>
          <footer>
            <b>{r.name}</b>
            <br />
            {r.role}
            {r.org ? `, ${r.org}` : null}
          </footer>
          <p className={ui.rowBody}>{r.quote}</p>
        </blockquote>
      ))}
    </Section>
  );
}
