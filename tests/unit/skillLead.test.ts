import { describe, expect, it } from "vitest";
import { librarySkills } from "@/content/skills-library";
import { skillLead } from "@/lib/skillLead";

describe("skill opening lines", () => {
  it.each(librarySkills.map((s) => [s.slug, skillLead(s)]))("%s reads as a sentence", (_slug, lead) => {
    expect(lead.length).toBeGreaterThan(20);
    expect(lead).not.toMatch(/\*\w|\w\*|`|:$| - [A-Z]\w*: |\w\s*=\s*\w+\.\w+\(/);
  });
});
