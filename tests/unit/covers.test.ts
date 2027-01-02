import { readdirSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { PIECES, shapes } from "@/components/covers/sort";
import { covers } from "@/components/covers/scenes";

const files = (dir: string) => readdirSync(`public/${dir}`).map((f) => f.replace(/\.\w+$/, ""));

describe("covers that can be played with", () => {
  it("has a set for every picture, and a picture for every set", () => {
    expect(covers.map((c) => c.id).sort()).toEqual(files("covers").sort());
  });
  it("has the baked lights for every colour of room", () => {
    for (const tone of ["blue", "white", "navy", "orange"]) expect(files("play")).toContain(`room-${tone}`);
  });
  it("builds sets with something to pick up", async () => {
    for (const id of ["mappls-shop", "intouch", "indane-yatra-mitra", "meeting-cost-calculator"]) {
      const shot = await covers.find((c) => c.id === id)!.shot();
      expect(shot.things.length, id).toBeGreaterThan(1);
    }
  });
});

describe("the mess that sorts itself", () => {
  it("is the same 240 pieces at every step, and ends at four times as many", () => {
    for (const s of shapes) expect(s).toHaveLength(PIECES);
    const last = shapes[3], after = last.filter((p) => p[0] > 0).length;
    expect(after / (PIECES - after)).toBe(4);
  });
});
