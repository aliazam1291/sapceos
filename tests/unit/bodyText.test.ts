import { describe, expect, it } from "vitest";
import { BODY_LINK, bodyTable, bodyTemplate, plainBody } from "@/lib/bodyText";
import { hostedWriting } from "@/content/writing";
import { sectionSlug } from "@/lib/slug";

const matches = (s: string) => [...s.matchAll(BODY_LINK)].map((m) => [m[1], m[2]]);

describe("body link markup", () => {
  it("matches https links and site paths", () => {
    expect(matches("See [the missions](/missions) and [Behance](https://www.behance.net/aliak8).")).toEqual([
      ["the missions", "/missions"],
      ["Behance", "https://www.behance.net/aliak8"],
    ]);
  });

  it("leaves anything else literal — no javascript:, data: or protocol-relative links", () => {
    expect(matches("[x](javascript:alert(1))")).toEqual([]);
    expect(matches("[x](data:text/html,hi)")).toEqual([]);
    expect(matches("[x](//evil.example)")).toEqual([]);
    expect(matches("[x](mailto:a@b.c)")).toEqual([]);
  });
});

describe("plainBody", () => {
  it("drops subhead markers and reduces links to their labels", () => {
    expect(plainBody(["## The learning", "### An entry", "Read [the PRD](/missions/x) first."])).toBe(
      "The learning An entry Read the PRD first.",
    );
  });

  it("drops figure lines", () => {
    expect(plainBody(["One.", "@figure cart", "Two."])).toBe("One. Two.");
  });
});

describe("sectionSlug", () => {
  it("makes stable anchor ids", () => {
    expect(sectionSlug("What I would measure")).toBe("what-i-would-measure");
    expect(sectionSlug("UX & UI")).toBe("ux-ui");
  });
});

describe("tables and templates", () => {
  const table = "| Job | Tool |\n| Look right | [Figma Make](https://figma.com) |";
  it("splits a table into rows and cells", () => {
    expect(bodyTable(table)).toEqual([["Job", "Tool"], ["Look right", "[Figma Make](https://figma.com)"]]);
    expect(bodyTable("A plain paragraph | with a bar")).toBeNull();
  });
  it("reads a template's title and text", () => {
    expect(bodyTemplate("@template PRD\n# Name\nOwner:")).toEqual({ title: "PRD", text: "# Name\nOwner:" });
    expect(bodyTemplate("@template no text")).toBeNull();
  });
  it("counts both as words, without the markup", () => {
    expect(plainBody([table, "@template PRD\nOwner"])).toBe("Job Tool Look right Figma Make Owner");
  });
  it("every table row in the writing is as wide as its header", () => {
    for (const p of hostedWriting)
      for (const part of p.body ?? []) {
        const rows = bodyTable(part);
        if (rows) for (const r of rows) expect(r, `${p.slug}: ${r[0]}`).toHaveLength(rows[0].length);
      }
  });
});
