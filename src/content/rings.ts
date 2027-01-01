import { building } from "./building";
import { fieldNotes } from "./field-notes";
import { gallery } from "./gallery";
import { labEntries } from "./lab";
import { problems } from "./problems";
import { tools } from "./tools";
import { hostedWriting } from "./writing";

export type Panel = { id: string; title: string; kind: string; line: string; href: string; img: string; full: string };
/** `href` is the page that has everything on that ring. */
export type Ring = { id: string; name: string; text: string; href: string; panels: Panel[] };

/** Its picture is a poster drawn by tools/posters.mjs, or the real thing. */
const poster = (id: string) => ({ img: `/rings/${id}.webp`, full: `/posters/${id}.webp` });
const bake = (src: string) => `/rings/${src.split("/").pop()!.replace(/\.\w+$/, ".webp")}`;

const slugOf = (title: string) => title.toLowerCase().replace(/\W+/g, "-");
const problem = (id: string) => problems.find((p) => p.id === id)!;
const result = (id: string, kind: string, art: string): Panel => {
  const p = problem(id);
  return { id, title: p.name, kind, line: `${p.value} ${p.label}. ${p.did}`, href: p.href, ...poster(art) };
};
const watchsense = building.find((b) => b.name === "WatchSense")!;

const products: Panel[] = [
  result("billing", "Self-serve billing", "mappls-shop"),
  result("answers", "Operations app", "intouch"),
  { id: "dumbmoney", title: "DumbMoney", kind: "My company", line: building.find((b) => b.name === "DumbMoney")!.line, href: "/dumbmoney", img: "/rings/dumbmoney.webp", full: "/ventures/dumbmoney.png" },
  result("roles", "Role-based app", "indane-yatra-mitra"),
  { id: "watchsense", title: watchsense.name, kind: watchsense.role, line: watchsense.line, href: watchsense.url, img: "/rings/watchsense.webp", full: "/rings/watchsense.webp" },
  ...labEntries.map((l) => ({ id: slugOf(l.title), title: l.title, kind: "Built on my own", line: l.premise, href: "/lab", ...poster(slugOf(l.title)) })),
];

const cases: Panel[] = [
  ...["quick-commerce-drip-pricing", "uber-driver-retention", "flipkart-product-discovery", "linear-vs-jira", "apple-ecosystem-fragmentation", "ai-code-assistant-adoption-paradox"].map((slug) => {
    const n = fieldNotes.find((f) => f.slug === slug)!;
    return { id: slug, title: n.title, kind: "Case study", line: n.premise, href: `/field-notes/${slug}`, ...poster(slug) };
  }),
  ...["agentic-checkout-upi", "prototype-first-prd-second", "prd-for-an-ai-feature"].map((slug) => {
    const w = hostedWriting.find((p) => p.slug === slug)!;
    return { id: slug, title: w.title, kind: w.kind === "essay" ? "Essay" : "Case study", line: w.line, href: w.href, ...poster(slug) };
  }),
];

const free: Panel[] = ["impact-effort-matrix", "prd-generator", "meeting-cost-calculator", "color-contrast-checker", "rice-score-calculator", "user-story-generator", "claude-md-generator", "sprint-capacity-calculator", "claude-skill-generator"].map((slug) => {
  const t = tools.find((x) => x.slug === slug)!;
  return { id: slug, title: t.name, kind: "Free tool", line: t.description.replace(/^Free [^:]+: /, "").replace(/^./, (c) => c.toUpperCase()), href: `/tools/${slug}`, ...poster(slug) };
});

const design: Panel[] = ["Sunder Masala", "Web3 NFT marketplace", "Wolf Casa", "Talent Connect", "TEDxSRMIST", "Health dashboard", "Rois", "Vivo mood board", "Lean Multiverse"].map((title) => {
  const g = gallery.find((x) => x.title === title)!;
  return { id: slugOf(title), title, kind: g.kind, line: g.client ? "Client work." : "My own project.", href: g.href ?? "/studio", img: bake(g.texture), full: g.full };
});

/** Bottom ring first: the order the camera meets them. */
export const rings: Ring[] = [
  { id: "products", name: "Products", text: "Shipped, live or built on my own.", href: "/missions", panels: products },
  { id: "cases", name: "Case studies", text: "Other people’s products, taken apart.", href: "/field-notes", panels: cases },
  { id: "tools", name: "Free tools", text: "No sign-up. Open one and use it.", href: "/tools", panels: free },
  { id: "design", name: "Design", text: "Brands, websites and interfaces.", href: "/studio", panels: design },
];
