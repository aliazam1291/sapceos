export const DRAFT = "[DRAFT — needs input]" as const;

export type MissionStatus = "active" | "shipped" | "archived";

/** One section of a Mission Report. `body` may be the DRAFT marker when unverified. */
export type ReportSection = {
  label: string;
  body: string | string[];
};

/**
 * How a product works, drawn instead of screenshotted (2026-11-19). Ali:
 * "tell the features, add graphs of features, what it's doing — we can't
 * add images." Client products can't be shown, so their mechanics are:
 * every diagram is a MODEL of the product's logic (its flow, its bands,
 * its cost curve), never a chart of real data, and says so in its caption.
 */
export type BlueprintDiagram =
  | {
      kind: "flow";
      title: string;
      caption: string;
      /** Left to right: inputs → what the product does → what the user gets. */
      columns: { label: string; nodes: { name: string; note?: string }[] }[];
    }
  | {
      kind: "bands";
      title: string;
      caption: string;
      unit: string;
      /** Axis end; the last band runs to it. */
      max: number;
      /** `range` is the band in words ("90–110%"), shown where bands stack. */
      bands: { from: number; to: number; label: string; range: string; tone: "ok" | "low" | "high" | "idle" }[];
      ticks: { at: number; label: string }[];
    }
  | {
      kind: "curve";
      title: string;
      caption: string;
      xLabel: string;
      yLabel: string;
      /** Piecewise-linear model, in illustrative units. */
      points: [number, number][];
      marks: { x: number; label: string }[];
      /** Labelled spans along the curve. */
      spans: { from: number; to: number; label: string }[];
    }
  | {
      kind: "matrix";
      title: string;
      caption: string;
      cols: string[];
      /** Each row: a label and, per column, the items that fall in it. */
      rows: { label: string; cells: string[][] }[];
    };

export type Blueprint = {
  /** The product's modules: what each one does, in a sentence. */
  features: { name: string; does: string; tag?: string }[];
  diagrams: BlueprintDiagram[];
};

/** How the nav groups projects: products he owns, client builds, platforms shipped. */
export type MissionGroup = "owned" | "client" | "platform";

export type Mission = {
  slug: string;
  title: string;
  /** Nav grouping. */
  group?: MissionGroup;
  /** Mechanics drawn on the report page (see Blueprint). */
  blueprint?: Blueprint;
  /**
   * Search copy written for the query a recruiter or hiring manager types
   * (2026-11-19). `description` replaces the generated meta description;
   * `keywords` lead the page's keywords and the CreativeWork JSON-LD.
   */
  seo?: { description: string; keywords: string[] };
  /** The same case study on Behance; shown on the report, sameAs in JSON-LD. Not a store link, so it never counts as proof. */
  behance?: string;
  org: string;
  role: string;
  period: string;
  /** ISO date this report last changed in substance; the sitemap's lastmod. */
  updated?: string;
  status: MissionStatus;
  /** One line, shown on the index. Show the problem, not the tech. */
  premise: string;
  stack: string[];
  /** Verified scale facts only. Empty when none exist. */
  signals: { label: string; value: string }[];
  /**
   * Success data. `results` are measured numbers transcribed from PROFILE.md
   * (never inferred); `measure` is what WILL be measured where nothing is
   * yet — the honest state of an active mission. A mission may have either,
   * both, or (shipped, no public metric) neither.
   */
  results?: { value: string; label: string; source?: string }[];
  measure?: string[];
  /**
   * Ownership, split three ways so a reader never assumes solo-dev or
   * assumes a PM who only wrote the doc. Every line is a PROFILE.md fact;
   * omit a key rather than guess it.
   */
  ownership?: { decided?: string[]; built?: string[]; withTeam?: string[] };
  report: ReportSection[];
  featured?: boolean;
  /** Path under /public — a real screenshot or render of the shipped thing. */
  cover?: string;
  /** Where the shipped thing can be opened — store listings, live URLs. Proof, not decoration. */
  links?: { label: string; href: string }[];
  /**
   * The public record behind a live link: what the store listing itself
   * shows, read on a date (PROFILE.md "Public listings"). It is the
   * listing's number, attributed and dated — not an outcome Ali claims.
   */
  listing?: {
    where: string;
    href: string;
    installs?: string;
    rating?: string;
    reviews?: number;
    updated?: string;
    /** ISO date the listing was read. */
    read: string;
  };
};

export type FieldNote = {
  slug: string;
  title: string;
  kind: "case-study" | "note";
  premise: string;
  published?: string;
  body: string[];
  cover?: string;
  /** Search phrases this note is written for; they lead the page keywords and the Article JSON-LD. */
  keywords?: string[];
  /** Drawn UI (UiSketch), placed in the body by a line `@figure <id>`. */
  figures?: NoteFigure[];
};

/*
 * A drawn interface for a case study (2026-12-01). A teardown of a public
 * product shows its screens as wireframes, never screenshots: the redesign is
 * the point, and a wireframe says "model" where a screenshot says "record".
 */
export type SketchLine = {
  label: string;
  value?: string;
  /** One line under the label: why the row exists, or what removes it. */
  note?: string;
  /** fee: a charge (amber); good: on the user's side (emerald); dim: secondary. */
  tone?: "fee" | "good" | "dim";
  kind?: "line" | "total" | "meter" | "toggle" | "banner" | "button";
  /** meter: 0..1 */
  fill?: number;
  /** toggle: ticked or not */
  on?: boolean;
  /** A short marker on a redesigned row: what changed ("New", "Moved up"). */
  tag?: string;
};

export type SketchScreen = { name: string; lines: SketchLine[] };

/** An illustrative fee schedule for the checkout simulator (lib/checkout.ts). */
export type CheckoutFees = {
  delivery: number;
  freeDeliveryFrom: number;
  handling: number;
  smallCart: number;
  smallCartUnder: number;
  rain: number;
};

export type NoteFigure =
  | {
      id: string;
      kind: "compare";
      title: string;
      caption: string;
      before: { label: string; screens: SketchScreen[] };
      after: { label: string; screens: SketchScreen[] };
    }
  | {
      id: string;
      kind: "journey";
      /** The chip before the title; "Flow" when unset ("Plan" for a rollout). */
      chip?: string;
      title: string;
      caption: string;
      steps: string[];
      lanes: { label: string; cells: { text: string; tone?: "fee" | "good" | "dim" }[] }[];
    }
  | {
      /** Published numbers, each with its source: what people say, sized. Never a projection. */
      id: string;
      kind: "stats";
      title: string;
      caption: string;
      items: { value: string; label: string; source: string; tone?: "fee" | "good" }[];
    }
  | {
      /** A working cart: add items, switch conditions, compare today's flow with the redesign. Illustrative fees. */
      id: string;
      kind: "simulator";
      title: string;
      caption: string;
      items: { id: string; name: string; price: number; start?: number }[];
      fees: CheckoutFees;
    }
  | {
      /** Success metrics as hypotheses: the shape each metric should take against a holdout, never values. */
      id: string;
      kind: "hypotheses";
      title: string;
      caption: string;
      weeks: number;
      metrics: {
        id: string;
        name: string;
        role: string;
        /** Better (+) or worse (−) than the holdout, one point per week from 0, in −1..1. */
        shape: number[];
        /** A line the metric must stay above (a guardrail) or end above (a success metric). */
        stop: number;
        stopLabel: string;
        /** What a reading means early, mid-test and late. */
        notes: [string, string, string];
      }[];
    }
  | {
      /** Success metrics: what is counted, which way it should move, and its role. */
      id: string;
      kind: "scorecard";
      title: string;
      caption: string;
      rows: { role: string; metric: string; how: string; target: string }[];
    };

export type OrbitTopic = {
  label: string;
  detail: string;
};

export type LabEntry = {
  title: string;
  premise: string;
  stack: string[];
  status: "live" | "open-source" | "prototype";
  href?: string;
  cover?: string;
};
