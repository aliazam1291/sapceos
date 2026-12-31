import { existsSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { designPicks, moreProblems, problems, writingPicks } from "@/content/problems";
import { fieldNotes } from "@/content/field-notes";
import { missions } from "@/content/missions";
import { results } from "@/content/results";
import { studioPieces } from "@/content/studio";
import { hostedWriting, isLive } from "@/content/writing";

/** The home page says nothing its own case studies don't. */
describe("home page problems", () => {
  const missionOf = (href: string) => missions.find((m) => `/missions/${m.slug}` === href);

  it.each(problems.filter((p) => p.href.startsWith("/missions/")))("$name: the headline number is on its case study", (p) => {
    const m = missionOf(p.href)!;
    expect(m).toBeDefined();
    const record = JSON.stringify([m.results, m.signals, m.listing]);
    expect(record).toContain(p.value.split(" /")[0].replace("+", ""));
  });

  it("quotes the store rating with the review count on file", () => {
    const listing = missionOf("/missions/indane-yatra-mitra")!.listing!;
    expect(problems.find((p) => p.id === "roles")!.label).toContain(`${listing.reviews} reviews`);
  });

  it("only shows changes that are in the results", () => {
    const record = JSON.stringify(results);
    for (const p of moreProblems.filter((x) => x.change.includes("%"))) expect(record).toContain(p.change.match(/[~+]?\d+%/)![0]);
  });

  it("links to pieces and pictures that exist", () => {
    for (const slug of designPicks) expect(existsSync(`public${studioPieces.find((p) => p.slug === slug)?.cover}`)).toBe(true);
    for (const p of problems) if (p.cover) expect(existsSync(`public${p.cover}`)).toBe(true);
    const live = [...hostedWriting.filter(isLive).map((w) => w.href), ...fieldNotes.map((n) => `/field-notes/${n.slug}`)];
    for (const w of writingPicks) expect(live).toContain(w.href);
  });
});
