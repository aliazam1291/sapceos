/**
 * The home page: problems, what was done about each, and what changed.
 *
 * The problem lines are written in plain words here; they are not quotes.
 * Every number is already on the linked project's record in missions.ts,
 * results.ts or venture.ts, and tests/unit/problems.test.ts holds them to it.
 */
export type Problem = {
  id: string;
  problem: string;
  did: string;
  value: string;
  label: string;
  bars?: { label: string; share: number; now?: boolean }[];
  cover?: string;
  name: string;
  href: string;
};

export const problems: Problem[] = [
  {
    id: "billing",
    problem: "Renewals are billed by hand, and it’s slow",
    did: "Traced one billing cycle with the people doing it. Wrote down the rules they had been deciding in their heads, then designed a store where customers renew and pay themselves.",
    value: "4×",
    label: "collections, compared with the manual process",
    bars: [
      { label: "By hand", share: 25 },
      { label: "With the store: 80% less manual work, 6,500+ users", share: 100, now: true },
    ],
    name: "Mappls Shop",
    href: "/missions/mappls-shop-admin",
  },
  {
    id: "answers",
    problem: "I can’t find an answer without calling someone",
    did: "Shaped it around the two things operators do constantly: filter and replay. Each part had to stay fast at full scale before the next one started.",
    value: "10,000+",
    label: "active vehicles on it, with room for 50,000",
    bars: [{ label: "In use today, against the size it was built for", share: 20, now: true }],
    name: "Mappls Intouch",
    href: "/missions/intouch",
  },
  {
    id: "roles",
    problem: "If everyone sees everything, it isn’t safe",
    did: "Designed it around who is responsible for what. Each role sees only what it answers for, and an alarm shows without a tap.",
    value: "4.5 / 5",
    label: "on Google Play, from 12 reviews in November 2026",
    bars: [{ label: "Google Play rating", share: 90, now: true }],
    name: "Indane Yatra Mitra",
    href: "/missions/indane-yatra-mitra",
  },
  {
    id: "coupons",
    problem: "Coupon codes never work at checkout",
    did: "Made checking the product. Codes go through automatic expiry and duplicate checks, then a person reads each one before it goes live.",
    value: "Live",
    label: "at dumbmoney.in. Next to measure: how many copied codes work",
    cover: "/ventures/dumbmoney.png",
    name: "DumbMoney, my own company",
    href: "/dumbmoney",
  },
];

export const moreProblems = [
  { problem: "Dashboards were slow under heavy data", did: "Added caching, reworked state handling and optimised the API calls.", change: "~40% faster" },
  { problem: "Data was misread from scanned documents", did: "Worked on AI text recognition in Datamatics’ research team.", change: "+30% accuracy" },
  { problem: "People got stuck part-way through a task", did: "Ran user research and usability testing at Datamatics.", change: "+15% tasks completed" },
  { problem: "A festival for 20,000 people needed running", did: "Directed Milan at SRM with a team from across the university.", change: "50+ people led" },
];

export const method = [
  { step: "Find the decision nobody has made", how: "I sit with the people doing the work and trace it end to end.", example: "Mappls Shop: one billing cycle, start to finish" },
  { step: "Draw it before writing much", how: "User flow and wireframe first, then a short document with the edge cases.", example: "PRDs with user stories and acceptance criteria" },
  { step: "Build it with the team", how: "I write front-end code in React and Angular, so I know what a request costs.", example: "A 10-person team, two-week sprints" },
  { step: "Check what happened", how: "After launch I compare the result with the way things worked before.", example: "4× collections against the manual process" },
];

export const designPicks = ["sunder-masala", "wolf-casa", "health-dashboard", "rois"];
export const writingPicks = [
  { href: "/field-notes/quick-commerce-drip-pricing", title: "Drip pricing in quick commerce checkout" },
  { href: "/writing/prototype-first-prd-second", title: "Prototype first, PRD second" },
  { href: "/writing/agentic-checkout-upi", title: "When the AI pays: agentic checkout on UPI" },
];
