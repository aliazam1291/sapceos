import { describe, expect, it } from "vitest";
import { feeLines, shownAt } from "@/lib/checkout";
import { getFieldNote } from "@/content/field-notes";

const fees = { delivery: 25, freeDeliveryFrom: 199, handling: 10, smallCart: 15, smallCartUnder: 99, rain: 15 };
const sum = (s: number, rain: boolean) => feeLines(s, rain, fees).reduce((t, l) => t + l.amount, 0);

describe("checkout simulator arithmetic", () => {
  it("matches the note's example: ₹32 milk in the rain is a ₹97 bill", () => {
    expect(32 + sum(32, true)).toBe(97);
  });

  it("drops the small-cart fee at the threshold and delivery at free-delivery", () => {
    expect(feeLines(99, false, fees).map((l) => l.key)).toEqual(["delivery", "handling"]);
    expect(feeLines(199, false, fees).map((l) => l.key)).toEqual(["handling"]);
  });

  it("charges nothing on an empty cart", () => {
    expect(feeLines(0, true, fees)).toEqual([]);
  });

  it("the redesign shows the full total at every step; today hides the fees until the bill", () => {
    const s = shownAt(32, 65);
    expect(s.every((x) => x.redesign === 97)).toBe(true);
    expect(s.map((x) => x.today)).toEqual([32, 32, 97, 97]);
  });

  it("the note's simulator uses the same schedule as this test", () => {
    const fig = getFieldNote("quick-commerce-drip-pricing")?.figures?.find((f) => f.kind === "simulator");
    expect(fig && "fees" in fig ? fig.fees : null).toEqual(fees);
  });

  it("every hypothesis shape is a value per week, inside −1..1, starting level", () => {
    const fig = getFieldNote("quick-commerce-drip-pricing")?.figures?.find((f) => f.kind === "hypotheses");
    if (!fig || fig.kind !== "hypotheses") throw new Error("no hypotheses figure");
    for (const m of fig.metrics) {
      expect(m.shape).toHaveLength(fig.weeks + 1);
      expect(m.shape[0]).toBe(0);
      expect(m.shape.every((v) => v >= -1 && v <= 1)).toBe(true);
    }
  });
});
