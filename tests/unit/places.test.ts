import { existsSync } from "node:fs";
import { expect, it } from "vitest";
import { placeOf, places } from "@/content/places";
import { skies } from "@/content/skies";
import { hostedWriting } from "@/content/writing";

it("every place is a page, and none stand on top of each other", () => {
  for (const p of places) expect(existsSync(`src/app${p.href === "/" ? "" : p.href}/page.tsx`), p.href).toBe(true);
  expect(new Set(places.map((p) => p.at.join())).size).toBe(places.length);
});

it("finds the place a deeper page belongs to", () => {
  expect(placeOf("/tools/prd-generator")?.href).toBe("/tools");
  expect(placeOf("/smaak/logos")?.href).toBe("/studio");
  expect(placeOf("/faq")).toBeUndefined();
});

it("every sky has its photograph, and every shot cover its link preview", () => {
  for (const s of Object.keys(skies)) expect(existsSync(`public/skies/${s}.webp`), s).toBe(true);
  for (const w of hostedWriting) if (w.cover?.startsWith("/posters/")) expect(existsSync(`public/share/${w.slug}.jpg`), w.slug).toBe(true);
});
