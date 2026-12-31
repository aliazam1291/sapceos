import { studioKindLabel, type StudioPiece } from "@/content/studio";
import type { Work } from "@/components/WorkGallery";

export const studioWork = (p: StudioPiece): Work => ({
  id: p.slug,
  title: p.title,
  line: `${p.brief} ${p.status === "client" ? "Client work." : "My own project."}`,
  src: p.cover ?? p.logo,
  fit: p.cover ? "cover" : "contain",
  dark: p.logoOnDark && !p.cover,
  kind: studioKindLabel[p.kind],
  href: p.behance ?? p.site,
  linkLabel: p.behance ? "See it on Behance" : "Visit the site",
});
