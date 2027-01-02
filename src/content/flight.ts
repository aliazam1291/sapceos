import { rings, type Panel } from "./rings";

/**
 * The game at /fly. Juno (juno.ts) is the co-pilot; every orange jet carries one piece of
 * work, so what you shoot down is the portfolio. Facts come from rings.ts.
 */
export type Target = Panel & { report: string };
export type Wave = { id: string; name: string; href: string; intro: string; targets: Target[] };

const INTROS = [
  "First wave. These carry products. Bring them down and I’ll show you what Ali made of each one.",
  "Three more. Other people’s products this time. He takes them apart to see what’s wrong.",
  "These carry free tools. No sign-up. You can keep what you hit.",
  "Last wave. Design work. Try not to scratch the paint.",
];

export const PER_WAVE = 3;
export const waves: Wave[] = rings.map((r, i) => ({ id: r.id, name: r.name, href: r.href, intro: INTROS[i], targets: r.panels.slice(0, PER_WAVE).map((p) => ({ ...p, report: report(p) })) }));
export const targets = waves.flatMap((w) => w.targets);

/** What Juno says when one goes down: its name, then the first thing it says about itself. */
function report(p: Panel) {
  return `${p.title}. ${p.line.split(/(?<=[.?!])\s/)[0]}`;
}
