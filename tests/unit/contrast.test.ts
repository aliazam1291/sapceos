import { describe, expect, it } from "vitest";
import { sortIdeas, verdict } from "@/components/tools/MatrixBoard";
import { contrast, nearest, parseHex } from "@/lib/contrast";

describe("contrast", () => {
  it("matches the known WCAG values", () => {
    expect(contrast([0, 0, 0], [255, 255, 255])).toBeCloseTo(21, 5);
    expect(contrast(parseHex("#767676")!, [255, 255, 255])).toBeCloseTo(4.54, 2);
    expect(contrast(parseHex("#8a8a8a")!, [255, 255, 255])).toBeCloseTo(3.45, 2);
  });
  it("finds a shade that passes, and leaves a passing one alone", () => {
    expect(contrast(parseHex(nearest([138, 138, 138], [255, 255, 255])!)!, [255, 255, 255])).toBeGreaterThanOrEqual(4.5);
    expect(nearest([0, 0, 0], [255, 255, 255])).toBe("#000000");
    expect(parseHex("#12")).toBeNull();
  });
});

it("the matrix puts quick wins first and drops the rest last", () => {
  const ideas = [
    { id: 1, name: "a", effort: 80, impact: 10 },
    { id: 2, name: "b", effort: 70, impact: 90 },
    { id: 3, name: "c", effort: 10, impact: 30 },
    { id: 4, name: "d", effort: 20, impact: 80 },
  ];
  expect(sortIdeas(ideas).map((i) => i.name).join("")).toBe("dbca");
  expect(verdict(ideas[3])).toBe("Do first");
});
