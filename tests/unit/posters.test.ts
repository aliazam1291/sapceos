import { existsSync } from "node:fs";
import { expect, test } from "vitest";
import { writingPicks } from "@/content/problems";
import { rings } from "@/content/rings";
import { skillsLibrary, tools } from "@/content/tools";

const there = (src: string) => existsSync(`public${src}`);

test("every piece on a ring has its picture, small and full size", () => {
  const all = rings.flatMap((r) => r.panels);
  expect(all.flatMap((p) => [p.img, p.full]).filter((src) => !there(src))).toEqual([]);
});

test("every tool and every pick on the home page has a poster", () => {
  const ids = [...tools.map((t) => t.slug), skillsLibrary.slug, ...writingPicks.map((w) => w.href.split("/").pop()!)];
  expect(ids.filter((id) => !there(`/posters/${id}.webp`))).toEqual([]);
});
