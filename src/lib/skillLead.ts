/*
 * A skill's opening line, fit to show (2026-12-30). content/skills-library.ts
 * is generated from each SKILL.md's first paragraph, which is markdown and is
 * sometimes a code sample, or a sentence that introduces a list the page does
 * not have. The generated file stays as it is; this is what readers see.
 */
export function skillLead(s: { lead: string; description: string }): string {
  const first = s.description.split(/(?<=[.!?])\s/)[0];
  // A code sample: `gold = mat.simple_material(…)`.
  if (/\w\s*=\s*\w+\.\w+\(/.test(s.lead)) return first;
  const text = s.lead
    .replace(/(\*{1,2})(\S(?:[^*]*\S)?)\1/g, "$2")
    .replace(/ - (?=[A-Z]\w*: )/g, " ")
    .trim();
  if (!text.endsWith(":")) return text;
  // Drop the sentence that introduced a list.
  return text.split(/(?<=[.!?])\s/).slice(0, -1).join(" ") || first;
}
