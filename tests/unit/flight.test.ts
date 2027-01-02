import { existsSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { PER_WAVE, targets, waves } from "@/content/flight";
import { juno } from "@/content/juno";

describe("the game at /fly", () => {
  it("has the twelve jets the page promises, each a different piece of work", () => {
    expect(waves.every((w) => w.intro && w.targets.length === PER_WAVE)).toBe(true);
    expect(new Set(targets.map((t) => t.id)).size).toBe(12);
  });
  it("gives each one a picture, a link and a short report", () => {
    for (const t of targets) {
      expect(existsSync(`public${t.img}`), t.img).toBe(true);
      expect(t.href).toMatch(/^(\/|https:\/\/)/);
      expect(t.report.startsWith(`${t.title}. `) && t.report.length < 190, t.report).toBe(true);
    }
  });
  it("greets by the time of day and has a line for every knot", () => {
    expect([2, 9, 14, 21].map((h) => juno.boot(h)[0].split(".")[0])).toEqual(["Good evening", "Good morning", "Good afternoon", "Good evening"]);
    expect(juno.knot).toHaveLength(4);
  });
});
