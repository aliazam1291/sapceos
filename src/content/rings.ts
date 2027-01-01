import { building } from "./building";
import { fieldNotes } from "./field-notes";
import { gallery } from "./gallery";
import { labEntries } from "./lab";
import { problems } from "./problems";
import { tools } from "./tools";
import { hostedWriting } from "./writing";

/** One piece of work hung on a ring. Without `img` its name is drawn large. */
export type Panel = { id: string; title: string; kind: string; line: string; href: string; img?: string; full?: string; big?: string };
/** `href` is the page that has everything on that ring. */
export type Ring = { id: string; name: string; text: string; href: string; panels: Panel[] };

const bake = (src: string) => `/rings/${src.split("/").pop()!.replace(/\.\w+$/, ".webp")}`;

const problem = (id: string) => problems.find((p) => p.id === id)!;
const result = (id: string, kind: string, full?: string): Panel => {
  const p = problem(id);
  return { id, title: p.name, kind, line: `${p.value} ${p.label}. ${p.did}`, href: p.href, ...(full ? { full, img: bake(full) } : { big: p.value }) };
};
const watchsense = building.find((b) => b.name === "WatchSense")!;

const products: Panel[] = [
  result("billing", "Self-serve billing"),
  result("answers", "Operations app", "/missions/intouch.jpg"),
  { id: "dumbmoney", title: "DumbMoney", kind: "My company", line: building.find((b) => b.name === "DumbMoney")!.line, href: "/dumbmoney", img: "/rings/dumbmoney.webp", full: "/ventures/dumbmoney.png" },
  result("roles", "Role-based app"),
  { id: "watchsense", title: watchsense.name, kind: watchsense.role, line: watchsense.line, href: watchsense.url, img: "/rings/watchsense.webp" },
  ...labEntries.map((l) => ({ id: l.title.toLowerCase().replace(/\W+/g, "-"), title: l.title, kind: "Built on my own", line: l.premise, href: "/lab", img: bake(l.cover!), full: l.cover })),
];

const cases: Panel[] = [
  ...["quick-commerce-drip-pricing", "uber-driver-retention", "flipkart-product-discovery", "linear-vs-jira", "apple-ecosystem-fragmentation", "ai-code-assistant-adoption-paradox"].map((slug) => {
    const n = fieldNotes.find((f) => f.slug === slug)!;
    return { id: slug, title: n.title, kind: "Case study", line: n.premise, href: `/field-notes/${slug}`, img: bake(n.cover!), full: n.cover };
  }),
  ...["agentic-checkout-upi", "prototype-first-prd-second", "prd-for-an-ai-feature"].map((slug) => {
    const w = hostedWriting.find((p) => p.slug === slug)!;
    return { id: slug, title: w.title, kind: w.kind === "essay" ? "Essay" : "Case study", line: w.line, href: w.href, img: bake(w.cover!), full: w.cover };
  }),
];

const free: Panel[] = ["impact-effort-matrix", "prd-generator", "meeting-cost-calculator", "color-contrast-checker", "rice-score-calculator", "user-story-generator", "claude-md-generator", "sprint-capacity-calculator", "claude-skill-generator"].map((slug) => {
  const t = tools.find((x) => x.slug === slug)!;
  return { id: slug, title: t.name, kind: "Free tool", line: t.description.replace(/^Free [^:]+: /, "").replace(/^./, (c) => c.toUpperCase()), href: `/tools/${slug}`, big: t.name };
});

const design: Panel[] = ["Sunder Masala", "Web3 NFT marketplace", "Wolf Casa", "Talent Connect", "TEDxSRMIST", "Health dashboard", "Rois", "Vivo mood board", "Lean Multiverse"].map((title) => {
  const g = gallery.find((x) => x.title === title)!;
  return { id: title.toLowerCase().replace(/\W+/g, "-"), title, kind: g.kind, line: g.client ? "Client work." : "My own project.", href: g.href ?? "/studio", img: bake(g.texture), full: g.full };
});

/** Bottom ring first: the order the camera meets them. */
export const rings: Ring[] = [
  { id: "products", name: "Products", text: "Shipped, live or built on my own.", href: "/missions", panels: products },
  { id: "cases", name: "Case studies", text: "Other people’s products, taken apart.", href: "/field-notes", panels: cases },
  { id: "tools", name: "Free tools", text: "No sign-up. Open one and use it.", href: "/tools", panels: free },
  { id: "design", name: "Design", text: "Brands, websites and interfaces.", href: "/studio", panels: design },
];
