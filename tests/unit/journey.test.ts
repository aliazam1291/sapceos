import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { readJourney } from "@/content/journey";
import { missions } from "@/content/missions";

/** JOURNEY.md is the home page's flight: it must read cleanly and claim nothing that is not on file. */
describe("JOURNEY.md", () => {
  const stops = readJourney();
  const record = [readFileSync("PROFILE.md", "utf8"), JSON.stringify(missions)].join(" ");

  it("has a date, a title and a sentence at every stop", () => {
    expect(stops.length).toBeGreaterThan(5);
    for (const s of stops) expect([s.when, s.title, s.text].every(Boolean), s.title).toBe(true);
  });

  it.each(stops.filter((s) => s.value && /\d\D*\d/.test(s.value)))("$title: $value is on file", (s) => {
    expect(record).toContain(s.value!.split(" /")[0]);
  });

  it("names every month that PROFILE.md names", () => {
    for (const s of stops.filter((x) => /^[A-Z][a-z]{2} \d{4}$/.test(x.when))) expect(record, s.when).toContain(s.when);
  });

  it("reads files saved on Windows, and says what is wrong", () => {
    expect(readJourney("## 2020 | A\r\n\r\nB.\r\n\r\n**3** c\r\n\r\n[d](/e)\r\n")).toEqual([{ when: "2020", title: "A", text: "B.", value: "3", label: "c", link: { text: "d", href: "/e" } }]);
    expect(() => readJourney("## No bar\n")).toThrow("needs a date");
  });
});
