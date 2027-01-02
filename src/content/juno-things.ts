import { existsSync } from "node:fs";
import path from "node:path";
import { building } from "./building";
import { fieldNotes } from "./field-notes";
import { labEntries } from "./lab";
import { missions } from "./missions";
import { experience, skills } from "./profile";
import { studioPieces } from "./studio";
import { tools } from "./tools";
import { hostedWriting, isLive } from "./writing";

/**
 * Everything on the site Juno can talk about by name, made from the content
 * files, so a new project or article is known to her without another edit.
 * Server only: the browser gets the result from /juno.json when she is opened.
 */
export type Kind = "project" | "case" | "writing" | "tool" | "design" | "lab" | "job" | "company";
export type Thing = {
  id: string;
  kind: Kind;
  name: string;
  /** Other words people use for it, lower case. */
  names: string[];
  say: string;
  /** A second way in, for "tell me more". */
  more?: string;
  /** What Ali did on it. */
  mine?: string;
  result?: string;
  stats?: { value: string; label: string }[];
  stack?: string[];
  href: string;
  img?: string;
};
export type Skill = { name: string; used: string[] };
export type Knowledge = { things: Thing[]; skills: Skill[] };

/** One plain line for each project. Numbers stay out: they come from the record. */
const PLAIN: Record<string, { say: string; names: string[] }> = {
  "mappls-shop-admin": { say: "Mappls Shop replaced renewals that were billed by hand. Customers now renew and pay for themselves.", names: ["mappls shop", "billing", "renewals", "subscription", "mappls gadgets", "collections", "4x collection", "payment", "shop admin"] },
  intouch: { say: "Mappls Intouch is an app for people who run a fleet and need an answer without calling someone.", names: ["intouch", "in touch", "fleet app"] },
  "indane-yatra-mitra": { say: "Indane Yatra Mitra follows Indian Oil’s gas tankers, and shows each person only what they answer for.", names: ["indane", "yatra mitra", "indian oil", "tanker", "lpg"] },
  "technician-app": { say: "The Technician App is for people who install and repair devices in the field, and are never at a desk.", names: ["technician", "technicians app"] },
  "iocl-geortd": { say: "GeoRTD is the pipeline that prepares Indian Oil’s road routes, so they can be trusted every time it runs.", names: ["geortd", "geo rtd", "route pipeline", "routes"] },
  "vahan-shakti": { say: "Vahan Shakti is a government vehicle platform. Ali built its map, and kept it useful with thousands of vehicles moving at once.", names: ["vahan", "shakti", "government project", "maps", "map project"] },
  locate: { say: "Locate lets a manufacturer watch its vehicles across Maharashtra, from a desk and from a phone.", names: ["locate", "manufacturer backend"] },
  "control-tower": { say: "Control Tower sorts alerts, so the team sees what matters first.", names: ["control tower", "ticketing"] },
  "fastag-platform": { say: "The FASTag Platform registers vehicles for toll tags, one at a time or many at once.", names: ["fastag", "toll"] },
  hermes: { say: "Hermes is an internal data tool for logistics teams.", names: ["hermes"] },
  "driver-safety": { say: "Driver Safety tells a fleet manager which driver to look at first, and why. It is for VinFast and SM Green.", names: ["driver safety", "vinfast", "sm green", "adas", "dms"] },
  "tata-power-contracts": { say: "This one is a contract dashboard for Tata Power. It compares each vehicle’s kilometres with its limit so far, not with the whole month.", names: ["tata power", "tata", "contract dashboard", "contract management"] },
  "toyota-device-health": { say: "Device Communication Health finds trackers that have gone quiet, for Toyota Logistics.", names: ["toyota", "device health", "device communication", "quiet trackers"] },
};

/** Words a title does not hold but a visitor would use. */
const ALSO: Record<string, string[]> = {
  "quick-commerce-drip-pricing": ["drip pricing", "blinkit", "zepto", "instamart", "hidden fees"],
  "uber-driver-retention": ["uber"],
  "flipkart-product-discovery": ["flipkart"],
  "linear-vs-jira": ["linear"],
  "apple-ecosystem-fragmentation": ["apple"],
  "ai-code-assistant-adoption-paradox": ["copilot", "code assistant"],
  "the-logistics-visibility-gap": ["visibility gap"],
  "agentic-checkout-upi": ["upi", "agentic checkout"],
  "prototype-first-prd-second": ["prototype first", "vibe coding"],
  "ai-agents-you-can-use": ["ai agents", "ai agent"],
  "ai-prototyping-tools-for-product-managers": ["prototyping tool"],
  "write-a-prd-with-ai": ["writing a prd", "write a prd"],
  "get-cited-by-ai-search": ["cited by chatgpt", "cited by ai", "ai search"],
  "ai-agent-frameworks": ["agent frameworks", "langgraph", "crewai"],
  "rice-score-calculator": ["rice", "prioritisation", "prioritization", "prioritising features"],
  "claude-md-generator": ["claude.md"],
  "color-contrast-checker": ["contrast", "contrast checker", "wcag", "readable"],
  "prd-generator": ["prd template"],
  "sprint-capacity-calculator": ["sprint capacity", "sprint planner", "sprint planning tool"],
  "meeting-cost-calculator": ["meeting cost"],
  "impact-effort-matrix": ["impact effort"],
  "user-story-generator": ["user story", "user stories", "acceptance criteria"],
  "claude-mcp-config-generator": ["mcp"],
  "claude-skill-generator": ["claude skill", "skill generator"],
  "tedx-srmist": ["tedx"],
  "web3-nft-marketplace": ["nft", "web3"],
};

/** The small copy of a picture, where there is one. */
const pic = (src?: string) => {
  const small = src && `/rings/${src.split("/").pop()!.replace(/\.\w+$/, ".webp")}`;
  return small && existsSync(path.join(process.cwd(), "public", small)) ? small : src;
};
const list = (a: string[]) => (a.length < 2 ? a.join("") : `${a.slice(0, -1).join(", ")} and ${a.at(-1)}`);
const low = (s: string) => s.replace(/^[A-Z](?![A-Z])/, (c) => c.toLowerCase());
const stop = (s: string) => (/[.?!”]$/.test(s) ? s : `${s}.`);

const projects: Thing[] = missions.map((m) => {
  const real = (m.results ?? []).filter((r) => /\d/.test(r.value));
  const stats = [...real.map((r) => ({ value: r.value, label: r.label })), ...(m.listing?.rating ? [{ value: `${m.listing.rating} / 5`, label: `Google Play, ${m.listing.reviews} reviews` }] : [])].slice(0, 3);
  const o = m.ownership;
  const parts = [o?.decided?.length ? `Decided: ${low(o.decided.slice(0, 2).join("; "))}.` : "", o?.built?.length ? `Built: ${low(o.built.slice(0, 2).join("; "))}.` : ""].filter(Boolean).join(" ");
  const next = m.measure?.length ? ` What will be measured: ${low(list(m.measure.slice(0, 2).map(low)))}.` : "";
  return {
    id: m.slug,
    kind: "project",
    name: m.slug === "mappls-shop-admin" ? "Mappls Shop" : m.title.split(" — ")[0],
    names: PLAIN[m.slug]?.names ?? [],
    say: PLAIN[m.slug]?.say ?? m.premise,
    more: m.premise,
    mine: parts || `Ali’s part was ${low(m.role.replaceAll(" · ", ", "))}.`,
    result: stats.length ? `Here is what was measured.` : `Nothing is measured yet, and its page says so.${next}`,
    stats,
    stack: [...m.stack],
    href: `/missions/${m.slug}`,
    img: pic(m.cover),
  };
});

const cases: Thing[] = fieldNotes.map((n) => ({
  id: n.slug,
  kind: "case",
  name: n.title,
  names: ALSO[n.slug] ?? [],
  say: n.premise,
  mine: "This is Ali’s own analysis of someone else’s product, not client work.",
  result: "It is an independent study, so there is no result to claim. It ends with what Ali would measure.",
  href: `/field-notes/${n.slug}`,
  img: pic(n.cover),
}));

const writing: Thing[] = hostedWriting.filter(isLive).map((w) => ({
  id: w.slug!,
  kind: w.kind === "case study" ? "case" : "writing",
  name: w.title,
  names: ALSO[w.slug!] ?? [],
  say: w.line,
  more: w.description,
  href: w.href,
  img: pic(w.cover),
}));

const free: Thing[] = tools.map((t) => ({
  id: t.slug,
  kind: "tool",
  name: t.name,
  names: ALSO[t.slug] ?? [],
  say: stop(t.description.replace(/^Free [^:]+: /, "").replace(/^./, (c) => c.toUpperCase())),
  more: "It is free, runs in your browser and needs no sign-up.",
  href: `/tools/${t.slug}`,
  img: pic(`/covers/${t.slug}.webp`),
}));

const design: Thing[] = studioPieces.map((p) => ({
  id: p.slug,
  kind: "design",
  name: p.title,
  names: ALSO[p.slug] ?? [],
  say: `${p.brief} ${p.status === "client" ? "Client work." : "Ali’s own project."}`,
  more: p.note ? stop(p.note.replaceAll(" · ", ". ")) : undefined,
  result: "No result is on file for this one, so I won’t claim any.",
  href: p.behance ?? "/studio",
  img: pic(p.cover),
}));

const lab: Thing[] = labEntries.map((l) => ({
  id: l.title.toLowerCase().replace(/\W+/g, "-"),
  kind: "lab",
  name: l.title,
  names: { "D3 Advanced Visuals": ["d3 visuals"], "Handwritten Text Recognition": ["handwriting", "handwritten", "ocr project"], "PUJ Obstruction Detection": ["ultrasound", "medical imaging"], "Carbon Footprint Calculator": ["carbon", "emissions"] }[l.title] ?? [],
  say: l.premise,
  mine: "Ali built it alone, to find something out.",
  result: "It was an experiment. Nothing was measured beyond it working.",
  stack: [...l.stack],
  href: "/lab",
  img: pic(l.cover),
}));

const JOB: Record<string, string[]> = { "Wise Work": ["wisework"], Datamatics: ["datamatic"], "Green Monk Energy": ["green monk"], "Tech Analogy": ["techanalogy"] };
const jobs: Thing[] = experience
  .filter((e) => e.org !== "DumbMoney" && e.org !== "Smaak.ux")
  .map((e) => {
    const now = e.org.startsWith("MapMyIndia"), name = e.org.replace(/ \[.*/, "");
    return {
      id: name.toLowerCase().replace(/\W+/g, "-"),
      kind: "job",
      name,
      names: now ? ["map my india", "mappls", "gtropy", "current company", "current job", "present job"] : (JOB[name] ?? []),
      say: now ? e.brief! : `${e.role}, ${e.period.replaceAll(" — ", " to ")}, ${e.place === "Remote" ? "remote" : e.place}. ${e.points.join(" ")}`.trim(),
      more: now ? e.points[1] : undefined,
      mine: now ? "Requirements, user flows, product documents and releases for three products, plus front-end code." : undefined,
      href: now ? "/missions" : "/mission-history",
    };
  });

const watch = building.find((b) => b.name === "WatchSense")!;
const companies: Thing[] = [
  { id: "dumbmoney", kind: "company", name: "DumbMoney", names: ["dumb money", "akshat somani", "akshat", "co founder", "cofounder", "from scratch", "from zero", "startup", "own company", "coupon", "coupons"], say: "DumbMoney is Ali’s own company, started with Akshat Somani. It finds coupon codes and checks each one before it goes live.", more: "The idea is fewer codes that work, not the longest list. Automatic checks first, then a person reads each one.", mine: "Ali is founder and Chief Product Officer: what it is for, what ships, and how codes are checked.", result: "No result is published yet. Next to measure: how many copied codes work.", href: "/dumbmoney", img: pic("/covers/dumbmoney.webp") },
  { id: "watchsense", kind: "company", name: "WatchSense", names: ["watch sense", "crm"], say: "WatchSense is what Ali is building now. It helps shops remember their customers and win them back.", more: watch.line, mine: "Ali is building it.", result: "It is new, so there is no result to share yet.", href: watch.url, img: pic("/covers/watchsense.webp") },
];

export function knowledge(): Knowledge {
  // Owned products first, so "show me the projects" starts with the strongest.
  const order = ["mappls-shop-admin", "intouch", "indane-yatra-mitra"];
  projects.sort((a, b) => (order.indexOf(a.id) + 99) % 99 - ((order.indexOf(b.id) + 99) % 99));
  const things = [...projects, ...companies, ...cases, ...writing, ...free, ...design, ...lab, ...jobs];
  return {
    things,
    skills: skills.flatMap((g) => g.items).map((name) => ({ name, used: things.filter((t) => t.stack?.some((s) => s.toLowerCase() === name.toLowerCase())).map((t) => t.name) })),
  };
}
